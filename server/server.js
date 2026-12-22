const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const multer = require('multer');
const connectDB = require('./config/db');
const upload = require('./middleware/upload');

// Load environment variables
dotenv.config();

// Fail fast in production if JWT_SECRET is missing
if (process.env.NODE_ENV === 'production' && (!process.env.JWT_SECRET || !process.env.JWT_SECRET.trim())) {
  console.error('[Security] FATAL: JWT_SECRET environment variable must be set in production.');
  process.exit(1);
}

// Connect to MongoDB
connectDB();

const app = express();

// Trust reverse proxy headers (Render / Vercel / Nginx)
app.set('trust proxy', 1);
app.disable('x-powered-by');

// Baseline HTTP security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Build allowed CORS origins from CLIENT_URL / CORS_ORIGINS (comma-separated)
const parseAllowedOrigins = () => {
  const raw = [process.env.CLIENT_URL, process.env.CORS_ORIGINS]
    .filter(Boolean)
    .join(',');
  const configured = raw
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  if (process.env.NODE_ENV !== 'production') {
    if (!configured.includes('http://localhost:5173')) {
      configured.push('http://localhost:5173');
    }
    if (!configured.includes('http://127.0.0.1:5173')) {
      configured.push('http://127.0.0.1:5173');
    }
  }
  if (process.env.ALLOW_GITHUB_PAGES !== 'false' && !configured.includes('https://1234holebasayya.github.io')) {
    configured.push('https://1234holebasayya.github.io');
  }
  return configured;
};

const allowedOrigins = parseAllowedOrigins();
const allowVercelPreviews = process.env.ALLOW_VERCEL_PREVIEWS === 'true';

app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser requests (health checks, curl, server-to-server)
    if (!origin) return callback(null, true);
    const normalized = origin.replace(/\/+$/, '');
    if (allowedOrigins.includes(normalized)) {
      return callback(null, true);
    }
    if (allowVercelPreviews && /^https:\/\/[a-zA-Z0-9-]+\.vercel\.app$/.test(normalized)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS origin denied: ${origin}`));
  },
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static uploaded files from configured upload directory
app.use('/uploads', express.static(upload.uploadDir));

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/posts', require('./routes/postRoutes'));
app.use('/api/connections', require('./routes/connectionRoutes'));
app.use('/api/discussions', require('./routes/discussionRoutes'));
app.use('/api/projects', require('./routes/projectRoutes'));
app.use('/api/opportunities', require('./routes/opportunityRoutes'));
app.use('/api/events', require('./routes/eventRoutes'));
app.use('/api/messages', require('./routes/messageRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Health check route (reports DB connectivity for Render/monitoring)
app.get('/api/health', (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    status: dbReady ? 'healthy' : 'degraded',
    database: dbReady ? 'connected' : 'disconnected',
    message: 'Campus Adda API is up and running!',
    timestamp: new Date().toISOString()
  });
});

// 404 Handler for API
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API route ${req.originalUrl} not found.`
  });
});

// Global Error Handler (handles Multer & CORS errors cleanly)
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message: err.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds the 5 MB size limit.'
        : err.message
    });
  }
  if (err && err.message && err.message.startsWith('Only image files')) {
    return res.status(400).json({ success: false, message: err.message });
  }
  if (err && err.message && err.message.startsWith('CORS origin denied')) {
    return res.status(403).json({ success: false, message: err.message });
  }

  console.error('[Global Error]:', err.stack || err.message);
  res.status(err.status || 500).json({
    success: false,
    message: process.env.NODE_ENV === 'production'
      ? 'Internal Server Error'
      : (err.message || 'Internal Server Error')
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(`Campus Adda Backend Running`);
  console.log(`Server listening on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`=========================================`);
});
