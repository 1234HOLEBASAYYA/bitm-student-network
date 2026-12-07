import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MotionConfig, AnimatePresence } from 'motion/react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';

// Layout Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import FloatingDockNav from './components/FloatingDockNav';
import ScrollToTop from './components/ScrollToTop';
import { PageTransition } from './components/motion/MotionSystem';

// Public & Auth Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import MotionPrimitivesDemoPage from './pages/MotionPrimitivesDemoPage';

// Protected Student Pages
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import ExploreStudentsPage from './pages/ExploreStudentsPage';
import ConnectionsPage from './pages/ConnectionsPage';
import CommunityFeedPage from './pages/CommunityFeedPage';
import DiscussionsPage from './pages/DiscussionsPage';
import ProjectsPage from './pages/ProjectsPage';
import OpportunitiesPage from './pages/OpportunitiesPage';
import EventsPage from './pages/EventsPage';
import MessagesPage from './pages/MessagesPage';
import NotificationsPage from './pages/NotificationsPage';
import AnnouncementsPage from './pages/AnnouncementsPage';
import SettingsPage from './pages/SettingsPage';

// Admin Protected Page
import AdminDashboardPage from './pages/AdminDashboardPage';

// Styles
import './styles/global.css';
import './styles/navbar.css';

const FallbackRedirect = () => {
  const { isAuthenticated } = useAuth();
  return <Navigate to={isAuthenticated ? '/dashboard' : '/'} replace />;
};

const withPageTransition = (element, isProtected = true, requireAdmin = false) => {
  const content = <PageTransition>{element}</PageTransition>;
  if (!isProtected) return content;
  return <ProtectedRoute requireAdmin={requireAdmin}>{content}</ProtectedRoute>;
};

const AnimatedRoutes = () => {
  const location = useLocation();
  // Group sub-routes (e.g. /messages/:id, /discussions/:id) so in-module navigation stays seamless
  const routeKey = '/' + (location.pathname.split('/')[1] || '');

  return (
    <AnimatePresence
      mode="wait"
      onExitComplete={() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' })}
    >
      <Routes location={location} key={routeKey}>
        {/* Public Routes */}
        <Route path="/" element={withPageTransition(<LandingPage />, false)} />
        <Route path="/motion-demo" element={withPageTransition(<MotionPrimitivesDemoPage />, false)} />
        <Route path="/login" element={withPageTransition(<LoginPage />, false)} />
        <Route path="/register" element={withPageTransition(<RegisterPage />, false)} />
        <Route path="/forgot-password" element={withPageTransition(<ForgotPasswordPage />, false)} />

        {/* Protected Student Routes */}
        <Route path="/dashboard" element={withPageTransition(<DashboardPage />)} />
        <Route path="/profile" element={withPageTransition(<ProfilePage />)} />
        <Route path="/profile/:id" element={withPageTransition(<ProfilePage />)} />
        <Route path="/explore" element={withPageTransition(<ExploreStudentsPage />)} />
        <Route path="/connections" element={withPageTransition(<ConnectionsPage />)} />
        <Route path="/feed" element={withPageTransition(<CommunityFeedPage />)} />
        <Route path="/posts/:id" element={withPageTransition(<CommunityFeedPage />)} />
        <Route path="/discussions" element={withPageTransition(<DiscussionsPage />)} />
        <Route path="/discussions/:id" element={withPageTransition(<DiscussionsPage />)} />
        <Route path="/projects" element={withPageTransition(<ProjectsPage />)} />
        <Route path="/projects/:id" element={withPageTransition(<ProjectsPage />)} />
        <Route path="/opportunities" element={withPageTransition(<OpportunitiesPage />)} />
        <Route path="/events" element={withPageTransition(<EventsPage />)} />
        <Route path="/messages" element={withPageTransition(<MessagesPage />)} />
        <Route path="/messages/:userId" element={withPageTransition(<MessagesPage />)} />
        <Route path="/notifications" element={withPageTransition(<NotificationsPage />)} />
        <Route path="/announcements" element={withPageTransition(<AnnouncementsPage />)} />
        <Route path="/announcements/:id" element={withPageTransition(<AnnouncementsPage />)} />
        <Route path="/settings" element={withPageTransition(<SettingsPage />)} />

        {/* Admin Only Route */}
        <Route path="/admin" element={withPageTransition(<AdminDashboardPage />, true, true)} />

        {/* Catch-all redirect */}
        <Route path="*" element={<FallbackRedirect />} />
      </Routes>
    </AnimatePresence>
  );
};

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Router basename={import.meta.env.BASE_URL}>
        <ScrollToTop />
        <AuthProvider>
          <NotificationProvider>
            <div className="app-container">
              <Navbar />
              <div className="main-content">
                <AnimatedRoutes />
              </div>
              <FloatingDockNav />
              <Footer />
            </div>
          </NotificationProvider>
        </AuthProvider>
      </Router>
    </MotionConfig>
  );
}

export default App;
