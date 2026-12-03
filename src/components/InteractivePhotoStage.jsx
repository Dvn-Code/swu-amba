import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import ambaEmblem from '../../Images/AMBA-Emblem.png';

/**
 * Lightweight, buttery-smooth interactive photo transition stage.
 * Uses AMBA Emblem cleanly whenever a slide has no custom uploaded picture yet.
 */
export default function InteractivePhotoStage({
  slides = [],
  intervalMs = 4600,
  height = 340,
  compact = false,
  className = '',
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const stageRef = useRef(null);
  const rafRef = useRef(null);

  const count = slides.length;
  const safeIdx = count > 0 ? activeIdx % count : 0;

  useEffect(() => {
    if (count <= 1 || paused) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % count);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [count, paused, intervalMs]);

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  if (count === 0) return null;

  const current = slides[safeIdx];

  const handleMove = (e) => {
    const el = stageRef.current;
    if (!el || rafRef.current) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia?.('(hover: hover)').matches) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const rect = el.getBoundingClientRect();
      const nx = (clientX - rect.left) / rect.width - 0.5;
      const ny = (clientY - rect.top) / rect.height - 0.5;
      el.style.transform = `perspective(1000px) rotateX(${(-ny * 4).toFixed(2)}deg) rotateY(${(nx * 5).toFixed(2)}deg)`;
    });
  };

  const handleLeave = () => {
    setPaused(false);
    const el = stageRef.current;
    if (el) el.style.transform = '';
  };

  const goPrev = () => setActiveIdx((prev) => (prev - 1 + count) % count);
  const goNext = () => setActiveIdx((prev) => (prev + 1) % count);

  return (
    <div
      ref={stageRef}
      className={`photo-stage ${compact ? 'photo-stage-compact' : ''} ${className}`}
      style={{ '--stage-height': `${height}px` }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={handleLeave}
      onPointerMove={handleMove}
    >
      {/* Crossfade Slide Layers */}
      {slides.map((slide, idx) => {
        const isActive = idx === safeIdx;
        const hasPhoto = Boolean(slide.image);
        return (
          <div
            key={slide.id || idx}
            className={`photo-stage-slide ${isActive ? 'is-active' : ''} ${
              !hasPhoto ? 'is-emblem-slide' : ''
            } ${slide.tone ? `tone-${slide.tone}` : ''}`}
            aria-hidden={!isActive}
          >
            {hasPhoto ? (
              <img
                src={slide.image}
                alt={slide.title || 'SWU PHINMA Student Ambassadors'}
                className="photo-stage-img"
                style={{ objectPosition: slide.position || 'center' }}
              />
            ) : (
              <div className="photo-stage-emblem-wrap">
                <img
                  src={ambaEmblem}
                  alt={slide.title || 'SWU PHINMA Student Ambassadors Emblem'}
                  className="photo-stage-emblem-img"
                />
              </div>
            )}
            <div className="photo-stage-scrim" />
          </div>
        );
      })}

      {/* Top Row: Tag + Slide Counter */}
      <div className="photo-stage-top">
        <span className="badge badge-dark-glass">
          <Sparkles size={11} /> {current.tag || 'SWU PHINMA'}
        </span>
        {count > 1 && (
          <span className="photo-stage-counter">
            {String(safeIdx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
        )}
      </div>

      {/* Prev / Next Controls */}
      {count > 1 && (
        <div className="photo-stage-arrows">
          <button
            type="button"
            className="photo-stage-nav-btn"
            onClick={goPrev}
            aria-label="Previous slide"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="photo-stage-nav-btn"
            onClick={goNext}
            aria-label="Next slide"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}

      {/* Bottom Caption & Progress Dots */}
      <div className="photo-stage-bottom">
        <div key={safeIdx} className="photo-stage-copy">
          <h3>{current.title}</h3>
          {current.subtitle && <p>{current.subtitle}</p>}
        </div>

        {count > 1 && (
          <div className="photo-stage-dots" role="tablist" aria-label="Showcase slides">
            {slides.map((s, idx) => (
              <button
                key={s.id || idx}
                type="button"
                role="tab"
                aria-selected={idx === safeIdx}
                aria-label={`Slide ${idx + 1}: ${s.title}`}
                className={`photo-stage-dot ${idx === safeIdx ? 'is-active' : ''}`}
                onClick={() => setActiveIdx(idx)}
              >
                {idx === safeIdx && !paused && (
                  <span
                    key={`prog-${safeIdx}`}
                    className="photo-stage-dot-fill"
                    style={{ animationDuration: `${intervalMs}ms` }}
                  />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
