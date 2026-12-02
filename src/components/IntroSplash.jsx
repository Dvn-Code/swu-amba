import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Volume2, VolumeX, ArrowRight } from 'lucide-react';
import horizontalIntroVid from '../../Vids/AMBA-Horizontal-Intro.mp4';
import verticalIntroVid from '../../Vids/AMBA-Vertical-Intro.mp4';

function getIsPortrait() {
  if (typeof window === 'undefined') return false;
  return window.innerHeight > window.innerWidth;
}

export default function IntroSplash({ onComplete }) {
  const [isPortrait, setIsPortrait] = useState(getIsPortrait);
  const [exiting, setExiting] = useState(false);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const videoRef = useRef(null);
  const completedRef = useRef(false);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    window.scrollTo(0, 0);
    setExiting(true);
    setTimeout(() => {
      window.scrollTo(0, 0);
      onComplete?.();
    }, 760);
  }, [onComplete]);

  // Watch orientation changes so phones get vertical and PC/laptop/tablets get horizontal
  useEffect(() => {
    const handleResize = () => setIsPortrait(getIsPortrait());
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('orientationchange', handleResize, { passive: true });
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  // Lock page scroll while intro is active & allow Escape key to skip
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') finishIntro();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [finishIntro]);

  // Ensure smooth playback whenever the active orientation video loads
  const videoSrc = isPortrait ? verticalIntroVid : horizontalIntroVid;

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = muted;
    const playPromise = vid.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Fallback: if browser blocks autoplay even when muted, still keep Skip accessible
        setReady(true);
      });
    }
  }, [videoSrc]);

  const toggleMute = () => {
    const vid = videoRef.current;
    const next = !muted;
    setMuted(next);
    if (vid) {
      vid.muted = next;
    }
  };

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid || !vid.duration || !Number.isFinite(vid.duration)) return;
    setProgress(Math.min(1, vid.currentTime / vid.duration));
  };

  return (
    <div
      className={`intro-splash ${exiting ? 'is-exiting' : ''}`}
      role="dialog"
      aria-label="SWU PHINMA Student Ambassadors Intro"
      aria-modal="true"
    >
      <video
        ref={videoRef}
        key={videoSrc}
        src={videoSrc}
        className={`intro-splash-video ${ready ? 'is-ready' : ''}`}
        autoPlay
        muted={muted}
        playsInline
        preload="auto"
        onCanPlay={() => setReady(true)}
        onTimeUpdate={handleTimeUpdate}
        onEnded={finishIntro}
        onError={finishIntro}
      />

      {/* Subtle Controls */}
      <div className="intro-splash-controls">
        <button
          type="button"
          className="intro-control-btn"
          onClick={toggleMute}
          aria-label={muted ? 'Unmute intro video' : 'Mute intro video'}
          title={muted ? 'Unmute' : 'Mute'}
        >
          {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
        <button
          type="button"
          className="intro-skip-btn"
          onClick={finishIntro}
        >
          <span>Skip Intro</span>
          <ArrowRight size={14} />
        </button>
      </div>

      {/* Ultra-thin live progress bar along bottom edge */}
      <div className="intro-progress-track" aria-hidden="true">
        <div
          className="intro-progress-fill"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </div>
  );
}
