import React from 'react';
import { Image as ImageIcon } from 'lucide-react';

export default function PhotoPlaceholder({
  tag = 'PHOTO SLOT',
  title = 'Organization Photograph',
  dimensions = '800 × 600 px',
  variant = 'dark',
  className = '',
  style = {},
  imageSrc = null,
}) {
  if (imageSrc) {
    return (
      <div className={`photo-placeholder ${className}`} style={{ padding: 0, border: 'none', ...style }}>
        <img src={imageSrc} alt={title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </div>
    );
  }

  return (
    <div
      className={`photo-placeholder ${variant === 'light' ? 'light' : ''} ${className}`}
      style={style}
      role="img"
      aria-label={`${title} placeholder`}
    >
      <span className="slot-tag">{tag}</span>
      <ImageIcon size={28} strokeWidth={1.6} style={{ opacity: 0.78 }} />
      <strong style={{ fontSize: '0.96rem', fontFamily: 'var(--font-display)' }}>{title}</strong>
      <span className="slot-dim">Replaceable Image Area • {dimensions}</span>
    </div>
  );
}
