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
  fullBleed = false,
  hideTag = false,
  hideCounter = false,
  className = '',
  onSlideClick,
  renderActions,
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const stageRef = useRef(null);
  const rafRef = useRef(null);
  const touchStartRef = useRef(null);

  const count = slides.length;
  const safeIdx = count > 0 ? activeIdx % count : 0;

  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (count <= 1 || paused || !inView) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % count);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [count, paused, inView, intervalMs]);

  useEffect(() => () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
  }, []);

  if (count === 0) return null;

  const current = slides[safeIdx];

  const handleMove = (e) => {
    if (fullBleed || e.pointerType !== 'mouse') return;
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

  const handleTouchStart = (e) => {
    const t = e.touches?.[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e) => {
    if (!touchStartRef.current || count <= 1) return;
    const t = e.changedTouches?.[0];
    if (t) {
      const dx = t.clientX - touchStartRef.current.x;
      const dy = t.clientY - touchStartRef.current.y;
      // Only trigger horizontal slide swipe if horizontal gesture dominates vertical scroll
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        if (dx < 0) goNext();
        else goPrev();
      }
    }
    touchStartRef.current = null;
  };

  return (
    <div
      ref={stageRef}
      className={`photo-stage ${compact ? 'photo-stage-compact' : ''} ${
        fullBleed ? 'photo-stage-fullbleed' : ''
      } ${onSlideClick ? 'photo-stage-clickable' : ''} ${className}`}
      style={{ '--stage-height': typeof height === 'number' ? `${height}px` : height }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={handleLeave}
      onPointerMove={handleMove}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onClick={() => {
        if (onSlideClick) onSlideClick(current, safeIdx);
      }}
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

      {/* Top Row: Tag + Slide Counter / Actions */}
      {(!hideTag || (!hideCounter && count > 1) || renderActions) && (
        <div
          className="photo-stage-top"
          style={hideTag ? { justifyContent: 'flex-end' } : undefined}
        >
          {!hideTag && (
            <span className="badge badge-dark-glass">
              <Sparkles size={11} /> {current.tag || 'SWU PHINMA'}
            </span>
          )}
          <div className="photo-stage-top-right" onClick={(e) => e.stopPropagation()}>
            {renderActions && renderActions(current, safeIdx)}
            {!hideCounter && count > 1 && (
              <span className="photo-stage-counter">
                {String(safeIdx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Prev / Next Controls */}
      {count > 1 && (
        <div className="photo-stage-arrows">
          <button
            type="button"
            className="photo-stage-nav-btn"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="Previous slide"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="photo-stage-nav-btn"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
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
          <div
            className="photo-stage-dots"
            role="tablist"
            aria-label="Showcase slides"
            onClick={(e) => e.stopPropagation()}
          >
            {slides.map((s, idx) => (
              <button
                key={s.id || idx}
                type="button"
                role="tab"
                aria-selected={idx === safeIdx}
                aria-label={`Slide ${idx + 1}: ${s.title}`}
                className={`photo-stage-dot ${idx === safeIdx ? 'is-active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx(idx);
                }}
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
