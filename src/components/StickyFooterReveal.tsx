import React, { useLayoutEffect, useRef, useState } from 'react';

interface StickyFooterRevealProps {
  curtainRef: React.RefObject<HTMLDivElement | null>;
  shouldReduceMotion: boolean | null;
  children: React.ReactNode;
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function StickyFooterReveal({
  curtainRef,
  shouldReduceMotion,
  children,
}: StickyFooterRevealProps) {
  const stickyWrapRef = useRef<HTMLDivElement | null>(null);
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const veilRef = useRef<HTMLDivElement | null>(null);
  const [canStick, setCanStick] = useState(true);

  useLayoutEffect(() => {
    const stickyEl = stickyWrapRef.current;
    const parallaxEl = parallaxRef.current;
    const veilEl = veilRef.current;
    if (!stickyEl || !parallaxEl || !veilEl) return;

    let rafId = 0;
    let footerH = stickyEl.offsetHeight || 720;

    const measure = () => {
      footerH = stickyEl.offsetHeight || 720;
      const viewH = window.innerHeight || 900;
      setCanStick(footerH <= viewH);
    };

    const updateReveal = () => {
      rafId = 0;
      const viewH = window.innerHeight || 900;
      const fitsViewport = footerH <= viewH;

      if (!fitsViewport) {
        stickyEl.style.visibility = 'visible';
        stickyEl.style.pointerEvents = 'auto';
        parallaxEl.style.transform = 'none';
        veilEl.style.opacity = '0';
        return;
      }

      const curtainRect = curtainRef.current?.getBoundingClientRect();
      if (!curtainRect) return;

      const hiddenBehindCurtain = curtainRect.bottom > viewH + 2;
      if (hiddenBehindCurtain) {
        stickyEl.style.visibility = 'hidden';
        stickyEl.style.pointerEvents = 'none';
        return;
      }

      stickyEl.style.visibility = 'visible';
      stickyEl.style.pointerEvents = 'auto';

      const reveal = clamp((viewH - curtainRect.bottom) / Math.max(footerH, 1), 0, 1);
      const yOffset = shouldReduceMotion ? 0 : (1 - reveal) * 44;
      const scale = shouldReduceMotion ? 1 : 0.972 + reveal * 0.028;

      parallaxEl.style.transformOrigin = '50% 100%';
      parallaxEl.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0) scale(${scale.toFixed(
        4
      )})`;
      veilEl.style.opacity = ((1 - reveal) * 0.55).toFixed(3);
    };

    const scheduleUpdate = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateReveal);
    };

    const syncAll = () => {
      measure();
      updateReveal();
    };

    syncAll();

    const ro = new ResizeObserver(syncAll);
    ro.observe(stickyEl);
    if (curtainRef.current) ro.observe(curtainRef.current);

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', syncAll, { passive: true });
    window.visualViewport?.addEventListener('resize', syncAll);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', syncAll);
      window.visualViewport?.removeEventListener('resize', syncAll);
    };
  }, [curtainRef, shouldReduceMotion]);

  return (
    <div
      ref={stickyWrapRef}
      className={
        canStick
          ? 'sticky bottom-0 z-[2] w-full overflow-hidden'
          : 'relative z-[2] w-full overflow-hidden'
      }
    >
      <div ref={parallaxRef} className="relative w-full will-change-transform">
        {children}
        <div
          ref={veilRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 bg-[#140E0D]"
          style={{ opacity: 0 }}
        />
      </div>
    </div>
  );
}
