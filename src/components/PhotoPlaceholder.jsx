import React from 'react';
import ambaEmblem from '../../Images/AMBA-Emblem.png';

export default function PhotoPlaceholder({
  title = 'SWU PHINMA Student Ambassadors',
  variant = 'dark',
  className = '',
  style = {},
  imageSrc = null,
}) {
  if (imageSrc) {
    return (
      <div className={`photo-placeholder has-image ${className}`} style={{ padding: 0, border: 'none', ...style }}>
        <img
          src={imageSrc}
          alt={title}
          loading="lazy"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={`photo-placeholder photo-emblem-fallback ${variant === 'light' ? 'light' : ''} ${className}`}
      style={style}
      role="img"
      aria-label={title}
    >
      <img
        src={ambaEmblem}
        alt={title}
        loading="lazy"
        className="photo-emblem-img"
      />
    </div>
  );
}
