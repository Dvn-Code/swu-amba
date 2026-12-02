import React from 'react';
import { AnimatedNumber } from './MotionPrimitives';

function parseAnimatedValue(val) {
  if (typeof val === 'number') {
    return { numeric: val, decimals: Number.isInteger(val) ? 0 : 1, prefix: '', suffix: '' };
  }
  if (typeof val === 'string') {
    const match = val.trim().match(/^([^0-9.-]*)([0-9]+(?:\.[0-9]+)?)(.*)$/);
    if (match) {
      const [, prefix, numStr, suffix] = match;
      const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0;
      return { numeric: Number(numStr), decimals, prefix, suffix };
    }
  }
  return null;
}

export default function StatCard({ label, value, meta, icon: Icon, accent = 'maroon', stagger = 0 }) {
  const parsed = parseAnimatedValue(value);

  return (
    <div
      className={`stat-card stagger-item ${accent === 'dark' ? 'dark-accent' : ''}`}
      style={{ '--stagger': stagger }}
    >
      <div className="stat-card-top">
        <span className="stat-card-label">{label}</span>
        {Icon && (
          <div className="stat-card-icon">
            <Icon size={19} />
          </div>
        )}
      </div>
      <div className="stat-card-value">
        {parsed ? (
          <AnimatedNumber
            value={parsed.numeric}
            decimals={parsed.decimals}
            prefix={parsed.prefix}
            suffix={parsed.suffix}
            delay={stagger * 85}
            duration={850}
          />
        ) : (
          value
        )}
      </div>
      {meta && <div className="stat-card-meta">{meta}</div>}
    </div>
  );
}
