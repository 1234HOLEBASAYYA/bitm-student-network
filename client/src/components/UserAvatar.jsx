import React, { useState, useEffect } from 'react';
import { resolveMediaUrl } from '../services/api';

/**
 * Displays a user avatar image with circular crop, consistent proportions,
 * and automatic fallback to stylized initials when no image is set or loading fails.
 */
const UserAvatar = ({
  src,
  name = 'User',
  size = 40,
  fontSize,
  className = '',
  style = {}
}) => {
  const [hasError, setHasError] = useState(false);

  const resolvedSrc = resolveMediaUrl(src);

  useEffect(() => {
    setHasError(false);
  }, [resolvedSrc]);

  const initial = (name || 'U').trim().charAt(0).toUpperCase() || 'U';
  const computedFontSize = fontSize || `${Math.max(12, Math.round(size * 0.4))}px`;

  const baseStyle = {
    width: `${size}px`,
    height: `${size}px`,
    minWidth: `${size}px`,
    minHeight: `${size}px`,
    borderRadius: '50%',
    overflow: 'hidden',
    flexShrink: 0,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    ...style
  };

  if (resolvedSrc && !hasError) {
    return (
      <img
        src={resolvedSrc}
        alt={name || 'User avatar'}
        className={className}
        onError={() => setHasError(true)}
        style={{
          ...baseStyle,
          objectFit: 'cover',
          display: 'block'
        }}
      />
    );
  }

  return (
    <div
      className={className}
      aria-label={name || 'User avatar'}
      style={{
        ...baseStyle,
        background: 'var(--primary, #1e3a8a)',
        color: '#ffffff',
        fontWeight: 700,
        fontSize: computedFontSize,
        userSelect: 'none'
      }}
    >
      {initial}
    </div>
  );
};

export default UserAvatar;
