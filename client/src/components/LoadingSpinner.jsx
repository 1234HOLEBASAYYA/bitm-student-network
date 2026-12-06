import React from 'react';
import { motion } from 'motion/react';
import BrandLogo from './BrandLogo';

const LoadingSpinner = ({ fullScreen = false, text = 'Loading...' }) => {
  const containerStyle = fullScreen
    ? {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '70vh',
        gap: '16px',
        color: '#64748b'
      }
    : {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '36px 16px',
        gap: '12px',
        color: '#64748b'
      };

  return (
    <motion.div
      style={containerStyle}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      {fullScreen && <BrandLogo size="md" showTagline />}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 0.85, ease: 'linear' }}
        style={{
          width: '38px',
          height: '38px',
          border: '3px solid #e2e8f0',
          borderTopColor: '#2864D9',
          borderRadius: '50%'
        }}
      />
      {text && (
        <motion.p
          initial={{ opacity: 0.5 }}
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
          style={{ fontSize: '0.92rem', fontWeight: 500, margin: 0 }}
        >
          {text}
        </motion.p>
      )}
    </motion.div>
  );
};

export default LoadingSpinner;
