import React, { useEffect, useRef } from 'react';

/**
 * Pure fluid visual canvas for the SWU PHINMA hero (zero dots, zero grid lines):
 * - Layered, translucent flowing maroon & charcoal silk ribbons that gently breathe
 * - Cursor-reactive wave deflection & soft velvet light wash
 * - Expanding concentric glass-pulse waves on click
 */
export default function HeroKineticCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const isTouchOrSmall =
      window.matchMedia?.('(hover: none)').matches || window.innerWidth <= 768;
    const staticMode = reducedMotion || isTouchOrSmall;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    let rafId = null;
    let isVisible = true;
    let lastFrameTime = 0;

    // Smoothly interpolated pointer coordinates for velvety motion
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false, strength: 0 };
    const waves = [];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!pointer.active) {
        pointer.x = pointer.tx = width * 0.5;
        pointer.y = pointer.ty = height * 0.5;
      }
    };

    const drawSilkBand = ({
      t,
      yRatio,
      thickness,
      amp,
      freq,
      speed,
      phase,
      fillTop,
      fillMid,
      fillBot,
      edgeStroke,
    }) => {
      const steps = 22;
      const dx = (width + 80) / steps;
      const baseY = height * yRatio;
      const topPts = [];
      const botPts = [];

      for (let i = 0; i <= steps; i++) {
        const x = -40 + i * dx;
        const primary = Math.sin(x * freq + t * speed + phase) * amp;
        const secondary = Math.cos(x * freq * 0.55 - t * speed * 0.65 + phase) * (amp * 0.45);

        // Cursor-reactive silk bend
        let bend = 0;
        if (pointer.strength > 0.005) {
          const dist = Math.hypot(x - pointer.x, baseY - pointer.y);
          const influence = Math.max(0, 1 - dist / 340);
          const dir = baseY < pointer.y ? -1 : 1;
          bend = influence * influence * 34 * dir * pointer.strength;
        }

        // Click glass-wave deflection
        for (let w = 0; w < waves.length; w++) {
          const wave = waves[w];
          const dist = Math.hypot(x - wave.x, baseY - wave.y);
          const delta = Math.abs(dist - wave.radius);
          if (delta < 65) {
            const k = (1 - delta / 65) * wave.alpha * 22;
            bend += Math.sin((delta / 65) * Math.PI) * k;
          }
        }

        const centerY = baseY + primary + secondary + bend;
        const localThick = thickness * (0.72 + 0.34 * Math.sin(x * freq * 0.8 - t * speed * 0.5 + phase));
        topPts.push({ x, y: centerY - localThick * 0.5 });
        botPts.push({ x, y: centerY + localThick * 0.5 });
      }

      // Filled translucent silk ribbon
      ctx.beginPath();
      ctx.moveTo(topPts[0].x, topPts[0].y);
      for (let i = 1; i < topPts.length; i++) {
        const prev = topPts[i - 1];
        const curr = topPts[i];
        ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
      }
      ctx.lineTo(topPts[topPts.length - 1].x, topPts[topPts.length - 1].y);

      for (let i = botPts.length - 1; i >= 0; i--) {
        const curr = botPts[i];
        const prev = botPts[Math.min(botPts.length - 1, i + 1)];
        ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
      }
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, baseY - thickness, width, baseY + thickness);
      grad.addColorStop(0, fillTop);
      grad.addColorStop(0.5, fillMid);
      grad.addColorStop(1, fillBot);
      ctx.fillStyle = grad;
      ctx.fill();

      // Subtle glossy highlight thread along top edge
      if (edgeStroke) {
        ctx.beginPath();
        ctx.moveTo(topPts[0].x, topPts[0].y);
        for (let i = 1; i < topPts.length; i++) {
          const prev = topPts[i - 1];
          const curr = topPts[i];
          ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
        }
        ctx.strokeStyle = edgeStroke;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
    };

    const renderFrame = (timeMs) => {
      if (!isVisible || document.hidden) {
        rafId = null;
        return;
      }
      if (!staticMode && timeMs - lastFrameTime < 30) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }
      lastFrameTime = timeMs;

      const t = staticMode ? 1.2 : timeMs * 0.001;
      ctx.clearRect(0, 0, width, height);

      // Ease pointer & activation strength
      pointer.x += (pointer.tx - pointer.x) * 0.09;
      pointer.y += (pointer.ty - pointer.y) * 0.09;
      const targetStrength = pointer.active ? 1 : 0;
      pointer.strength += (targetStrength - pointer.strength) * 0.07;

      // Layered flowing silk bands — upper sweep & lower sweep
      drawSilkBand({
        t,
        yRatio: 0.17,
        thickness: 96,
        amp: 28,
        freq: 0.0026,
        speed: 0.65,
        phase: 0.4,
        fillTop: 'rgba(125, 18, 35, 0.02)',
        fillMid: 'rgba(125, 18, 35, 0.085)',
        fillBot: 'rgba(74, 8, 18, 0.03)',
        edgeStroke: 'rgba(125, 18, 35, 0.14)',
      });

      drawSilkBand({
        t,
        yRatio: 0.24,
        thickness: 52,
        amp: 20,
        freq: 0.0034,
        speed: -0.5,
        phase: 2.1,
        fillTop: 'rgba(18, 18, 21, 0.015)',
        fillMid: 'rgba(18, 18, 21, 0.045)',
        fillBot: 'rgba(125, 18, 35, 0.02)',
        edgeStroke: 'rgba(18, 18, 21, 0.08)',
      });

      drawSilkBand({
        t,
        yRatio: 0.83,
        thickness: 108,
        amp: 30,
        freq: 0.0024,
        speed: -0.6,
        phase: 1.3,
        fillTop: 'rgba(74, 8, 18, 0.03)',
        fillMid: 'rgba(150, 26, 46, 0.09)',
        fillBot: 'rgba(125, 18, 35, 0.02)',
        edgeStroke: 'rgba(125, 18, 35, 0.16)',
      });

      drawSilkBand({
        t,
        yRatio: 0.77,
        thickness: 48,
        amp: 18,
        freq: 0.0036,
        speed: 0.48,
        phase: 3.7,
        fillTop: 'rgba(18, 18, 21, 0.02)',
        fillMid: 'rgba(18, 18, 21, 0.05)',
        fillBot: 'rgba(18, 18, 21, 0.015)',
        edgeStroke: 'rgba(18, 18, 21, 0.09)',
      });

      // Clean expanding concentric glass ripples on click
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.radius += 5.2;
        w.alpha *= 0.956;
        if (w.alpha < 0.012 || w.radius > Math.max(width, height) * 0.72) {
          waves.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(125, 18, 35, ${w.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        if (w.radius > 24) {
          ctx.beginPath();
          ctx.arc(w.x, w.y, w.radius - 22, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(18, 18, 21, ${(w.alpha * 0.4).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      if (!staticMode) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const handlePointerMove = (e) => {
      if (staticMode || e.pointerType !== 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      pointer.tx = e.clientX - rect.left;
      pointer.ty = e.clientY - rect.top;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const handlePointerDown = (e) => {
      if (staticMode) return;
      const rect = canvas.getBoundingClientRect();
      waves.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        radius: 12,
        alpha: 0.36,
      });
    };

    const startLoop = () => {
      if (!rafId && isVisible && !document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const onResize = () => {
      resize();
      if (staticMode) renderFrame(0);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible && !staticMode) startLoop();
      },
      { threshold: 0.01 }
    );

    const onVisChange = () => {
      if (!document.hidden && isVisible && !staticMode) startLoop();
    };

    const parent = canvas.parentElement;
    resize();
    if (parent && !staticMode) observer.observe(parent);
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisChange);
    if (!staticMode) {
      parent?.addEventListener('pointermove', handlePointerMove, { passive: true });
      parent?.addEventListener('pointerleave', handlePointerLeave);
      parent?.addEventListener('pointerdown', handlePointerDown);
      startLoop();
    } else {
      renderFrame(0);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisChange);
      if (!staticMode) {
        parent?.removeEventListener('pointermove', handlePointerMove);
        parent?.removeEventListener('pointerleave', handlePointerLeave);
        parent?.removeEventListener('pointerdown', handlePointerDown);
      }
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-kinetic-canvas" aria-hidden="true" />;
}
