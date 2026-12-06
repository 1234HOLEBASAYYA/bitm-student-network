import React from 'react';

/**
 * Campus Adda official brand mark & lockup.
 * Colors: Midnight Navy (#142D55), Royal Blue (#2864D9), clean white tile (#FFFFFF).
 */
export const CampusAddaMark = ({ size = 40, darkBg = false }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    style={{ flexShrink: 0, display: 'block' }}
  >
    <rect
      width="64"
      height="64"
      rx="16"
      fill="#FFFFFF"
    />
    <rect
      x="1"
      y="1"
      width="62"
      height="62"
      rx="15"
      stroke={darkBg ? 'rgba(255,255,255,0.22)' : '#E2E8F0'}
      strokeWidth="2"
    />
    <path
      d="M44.5 19.5C41.2 16.4 36.8 14.5 31.8 14.5C21.7 14.5 13.5 22.5 13.5 32C13.5 41.5 21.7 49.5 31.8 49.5C36.9 49.5 41.4 47.5 44.7 44.3"
      stroke="#142D55"
      strokeWidth="7.2"
      strokeLinecap="round"
    />
    <path
      d="M40.5 26.2C38.4 23.7 35.3 22.2 31.8 22.2C26.2 22.2 21.8 26.6 21.8 32C21.8 37.4 26.2 41.8 31.8 41.8C35.3 41.8 38.4 40.3 40.5 37.8"
      stroke="#2864D9"
      strokeWidth="4.4"
      strokeLinecap="round"
    />
    <circle cx="44" cy="32" r="4.5" fill="#2864D9" />
  </svg>
);

const BrandLogo = ({
  size = 'md',
  showTagline = false,
  darkBg = false,
  centered = false,
  className = ''
}) => {
  const iconSize = size === 'sm' ? 30 : size === 'lg' ? 50 : 40;
  const titleFontSize = size === 'sm' ? '0.98rem' : size === 'lg' ? '1.48rem' : '1.16rem';
  const taglineFontSize = size === 'sm' ? '0.64rem' : size === 'lg' ? '0.78rem' : '0.7rem';

  return (
    <div
      className={`campus-adda-brand ${className}`}
      style={{
        display: 'inline-flex',
        flexDirection: centered ? 'column' : 'row',
        alignItems: 'center',
        gap: size === 'lg' ? '10px' : '10px',
        textAlign: centered ? 'center' : 'left'
      }}
    >
      <CampusAddaMark size={iconSize} darkBg={darkBg} />
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
        <span
          style={{
            fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
            fontSize: titleFontSize,
            fontWeight: 800,
            letterSpacing: '-0.02em',
            color: darkBg ? '#FFFFFF' : '#142D55'
          }}
        >
          Campus{' '}
          <span style={{ color: darkBg ? '#60A5FA' : '#2864D9' }}>
            Adda
          </span>
        </span>
        {showTagline && (
          <span
            style={{
              fontSize: taglineFontSize,
              fontWeight: 600,
              color: darkBg ? '#94A3B8' : '#2864D9',
              letterSpacing: '0.01em',
              marginTop: '2px'
            }}
          >
            Your Campus. Your Community.
          </span>
        )}
      </div>
    </div>
  );
};

export default BrandLogo;
