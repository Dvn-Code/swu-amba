import React, { useState, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import PhotoPlaceholder from './PhotoPlaceholder';

/**
 * Full-bleed 3D orbiting panoramic carousel:
 * - Center main screen + angled left/right screens + background screens peeking behind
 * - Zero hard clipping barrier: all cards physically glide & rotate in 3D space
 * - Supports touch swipe, mouse drag, horizontal trackpad scroll, clicking any card, and Prev/Next
 */
export default function TriptychCarousel({ items = [] }) {
  const count = items.length;
  const [centerIdx, setCenterIdx] = useState(count > 1 ? 1 : 0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartX = useRef(null);
  const wheelLockRef = useRef(0);
  const didSwipeRef = useRef(false);

  if (count === 0) return null;

  const wrap = (i) => ((i % count) + count) % count;

  // Compute shortest circular signed offset from centerIdx (-2, -1, 0, +1, +2)
  const getRelativeOffset = (idx) => {
    let diff = idx - centerIdx;
    const half = count / 2;
    if (diff > half) diff -= count;
    if (diff < -half) diff += count;
    return diff;
  };

  const goPrev = () => setCenterIdx((i) => wrap(i - 1));
  const goNext = () => setCenterIdx((i) => wrap(i + 1));

  const handlePointerDown = (e) => {
    if (e.target.closest('button')) return;
    dragStartX.current = e.clientX;
    didSwipeRef.current = false;
    setIsDragging(true);
    setDragOffset(0);
  };

  const handlePointerMove = (e) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    if (Math.abs(dx) > 8) didSwipeRef.current = true;
    setDragOffset(Math.max(-110, Math.min(110, dx * 0.45)));
  };

  const finishDrag = (e) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    setIsDragging(false);
    setDragOffset(0);

    if (dx <= -38) {
      goNext();
    } else if (dx >= 38) {
      goPrev();
    }
  };

  const handleWheel = (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 16) return;
    const now = Date.now();
    if (now - wheelLockRef.current < 340) return;
    wheelLockRef.current = now;
    if (e.deltaX > 0) goNext();
    else goPrev();
  };

  const handleCardClick = (idx, offset) => {
    if (didSwipeRef.current || offset === 0) return;
    setCenterIdx(idx);
  };

  return (
    <div
      className={`showcase-triptych-stage ${isDragging ? 'is-dragging' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onPointerLeave={(e) => {
        if (dragStartX.current !== null) finishDrag(e);
      }}
      onWheel={handleWheel}
      role="region"
      aria-label="Ambassadors in Action panoramic gallery"
    >
      <div
        className="triptych-orbit-track"
        style={{
          transform: dragOffset ? `translate3d(${dragOffset.toFixed(1)}px, 0, 0)` : undefined,
        }}
      >
        {items.map((item, idx) => {
          const offset = getRelativeOffset(idx);
          const posClass =
            offset === 0
              ? 'pos-center'
              : offset === -1
              ? 'pos-left'
              : offset === 1
              ? 'pos-right'
              : offset < -1
              ? 'pos-far-left'
              : 'pos-far-right';

          return (
            <div
              key={item.id}
              className={`triptych-orbit-card ${posClass}`}
              onClick={() => handleCardClick(idx, offset)}
              role={offset !== 0 ? 'button' : undefined}
              tabIndex={offset !== 0 ? 0 : undefined}
              aria-label={offset !== 0 ? `Focus ${item.label}` : item.label}
              onKeyDown={(e) => {
                if (offset !== 0 && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  setCenterIdx(idx);
                }
              }}
            >
              <PhotoPlaceholder
                className="triptych-photo"
                title={item.title}
                imageSrc={item.image}
              />
              <div className="triptych-caption">
                <span>{item.label}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="triptych-reflection" aria-hidden="true" />

      {/* Clean Prev / Next Controls (No Dots) */}
      <div className="triptych-controls">
        <button
          type="button"
          className="triptych-nav-btn"
          onClick={goPrev}
          aria-label="Previous showcase photo"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          className="triptych-nav-btn"
          onClick={goNext}
          aria-label="Next showcase photo"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
