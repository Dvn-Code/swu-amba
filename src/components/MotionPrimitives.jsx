import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, CheckCircle2 } from 'lucide-react';

/**
 * Scroll-triggered reveal wrapper using IntersectionObserver.
 */
export function Reveal({
  children,
  direction = 'up',
  delay = 0,
  threshold = 0.12,
  className = '',
  style = {},
  as: Tag = 'div',
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold, rootMargin: '0px 0px -36px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return (
    <Tag
      ref={ref}
      className={`reveal reveal-${direction} ${visible ? 'is-visible' : ''} ${className}`}
      style={{ '--reveal-delay': `${delay}ms`, ...style }}
    >
      {children}
    </Tag>
  );
}

/**
 * Smooth ease-out animated number counter triggered when visible.
 */
export function AnimatedNumber({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  duration = 950,
  delay = 0,
}) {
  const numericTarget = Number(value);
  const isNumeric = Number.isFinite(numericTarget);
  const [display, setDisplay] = useState(isNumeric ? 0 : value);
  const ref = useRef(null);
  const hasAnimatedRef = useRef(false);
  const prevTargetRef = useRef(0);

  useEffect(() => {
    if (!isNumeric) {
      setDisplay(value);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const startAnimation = (fromVal, toVal) => {
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        setDisplay(toVal);
        prevTargetRef.current = toVal;
        return;
      }

      let rafId = null;
      const timerId = setTimeout(() => {
        const startTime = performance.now();
        const step = (now) => {
          const progress = Math.min(1, (now - startTime) / duration);
          // Ease out quart
          const eased = 1 - Math.pow(1 - progress, 4);
          const current = fromVal + (toVal - fromVal) * eased;
          setDisplay(current);
          if (progress < 1) {
            rafId = requestAnimationFrame(step);
          } else {
            setDisplay(toVal);
            prevTargetRef.current = toVal;
          }
        };
        rafId = requestAnimationFrame(step);
      }, hasAnimatedRef.current ? 0 : delay);

      return () => {
        clearTimeout(timerId);
        if (rafId) cancelAnimationFrame(rafId);
      };
    };

    if (hasAnimatedRef.current) {
      return startAnimation(prevTargetRef.current, numericTarget);
    }

    let cleanupAnim = null;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimatedRef.current) {
            hasAnimatedRef.current = true;
            cleanupAnim = startAnimation(0, numericTarget);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (cleanupAnim) cleanupAnim();
    };
  }, [numericTarget, isNumeric, duration, delay, value]);

  const formatted = isNumeric
    ? decimals > 0
      ? Number(display).toFixed(decimals)
      : Math.round(Number(display)).toLocaleString()
    : value;

  return (
    <span ref={ref}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/**
 * Interactive 3D perspective tilt card wrapper.
 */
export function TiltCard({ children, className = '', style = {}, maxTilt = 5 }) {
  const ref = useRef(null);

  const handleMove = (e) => {
    const el = ref.current;
    if (!el || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width - 0.5;
    const py = y / rect.height - 0.5;
    const rotateY = px * maxTilt * 2;
    const rotateX = -py * maxTilt * 2;
    el.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = '';
  };

  return (
    <div
      ref={ref}
      className={`tilt-card ${className}`}
      style={style}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      {children}
    </div>
  );
}

/**
 * Top viewport scroll progress bar.
 */
export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div
      className="scroll-progress-bar"
      style={{ transform: `scaleX(${progress})` }}
      aria-hidden="true"
    />
  );
}

/**
 * Floating back-to-top button that pops in after scrolling.
 */
export function BackToTopButton() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 360);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      type="button"
      className={`back-to-top-btn ${show ? 'visible' : ''}`}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      title="Back to top"
    >
      <ArrowUp size={18} />
    </button>
  );
}

/**
 * Global interactive click ripple + hover spotlight controller.
 */
export function InteractiveEffects() {
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const handlePointerDown = (e) => {
      const target = e.target.closest?.('.btn, .pill-btn, .demo-account-btn');
      if (!target || target.disabled) return;

      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2.1;
      const ripple = document.createElement('span');
      ripple.className = 'click-ripple';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left}px`;
      ripple.style.top = `${e.clientY - rect.top}px`;

      target.appendChild(ripple);
      setTimeout(() => ripple.remove(), 620);
    };

    let moveRaf = null;
    const handlePointerMove = (e) => {
      if (moveRaf) return;
      const clientX = e.clientX;
      const clientY = e.clientY;
      const card = e.target.closest?.('.card-hover');
      if (!card) return;
      moveRaf = requestAnimationFrame(() => {
        moveRaf = null;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(clientX - rect.left).toFixed(0)}px`);
        card.style.setProperty('--my', `${(clientY - rect.top).toFixed(0)}px`);
      });
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      if (moveRaf) cancelAnimationFrame(moveRaf);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  return null;
}

const CONFETTI_PARTICLES = [
  { tx: '-64px', ty: '-72px', rot: '-160deg', color: '#4A0812', delay: '0ms' },
  { tx: '68px', ty: '-68px', rot: '180deg', color: '#961A2E', delay: '40ms' },
  { tx: '-88px', ty: '-18px', rot: '-210deg', color: '#121215', delay: '70ms' },
  { tx: '88px', ty: '-14px', rot: '220deg', color: '#630C1A', delay: '90ms' },
  { tx: '-42px', ty: '-96px', rot: '140deg', color: '#7D1223', delay: '50ms' },
  { tx: '44px', ty: '-94px', rot: '-150deg', color: '#121215', delay: '80ms' },
  { tx: '-70px', ty: '42px', rot: '190deg', color: '#961A2E', delay: '110ms' },
  { tx: '72px', ty: '38px', rot: '-190deg', color: '#4A0812', delay: '60ms' },
  { tx: '0px', ty: '-104px', rot: '260deg', color: '#E7C4CA', delay: '20ms' },
  { tx: '-24px', ty: '64px', rot: '-120deg', color: '#4A0812', delay: '120ms' },
  { tx: '26px', ty: '62px', rot: '130deg', color: '#121215', delay: '100ms' },
];

/**
 * Celebratory animated checkmark + SWU Maroon confetti burst for form completions.
 */
export function SuccessCelebration({ size = 68 }) {
  return (
    <div className="success-burst-wrap" style={{ marginBottom: 18 }}>
      <span className="success-ring" />
      {CONFETTI_PARTICLES.map((p, idx) => (
        <span
          key={idx}
          className="confetti-piece"
          style={{
            background: p.color,
            '--tx': p.tx,
            '--ty': p.ty,
            '--rot': p.rot,
            '--delay': p.delay,
          }}
        />
      ))}
      <div
        className="success-icon-pop"
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          background: 'linear-gradient(145deg, var(--maroon-800), var(--maroon-600))',
          color: '#FFFFFF',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 12px 28px rgba(74, 8, 18, 0.34)',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <CheckCircle2 size={Math.round(size * 0.5)} />
      </div>
    </div>
  );
}
