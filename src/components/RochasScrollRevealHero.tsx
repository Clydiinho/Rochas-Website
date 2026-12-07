/**
 * Rochas Hotel — Scroll-Driven O Reveal Hero
 * Opens on Natural Canvas (#F4EBDD) with architectural ROCHAS typography (Charcoal Earth #29251F).
 * The O is a transparent circular portal into the single, shared Rochas Hotel hero photograph,
 * which seamlessly expands from the circular letterform into the full-viewport hero on scroll.
 */

import React, { useCallback, useLayoutEffect, useRef } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { HOTEL_MEDIA } from '../../media-config';
import { MakalaniCornerFrame } from './CulturalPatterns';

interface RochasScrollRevealHeroProps {
  shouldReduceMotion: boolean | null;
  onRevealStateChange: (revealComplete: boolean, pastHero: boolean) => void;
  onOpenLocationExperience: (triggerEl?: HTMLButtonElement | null) => void;
  heroHeader?: React.ReactNode;
}

interface MeasuredMetrics {
  stageW: number;
  stageH: number;
  oInitX: number;
  oInitY: number;
  oRadius: number;
  endRadius: number;
  maxLetterTravelX: number;
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function smoothstep(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeOutQuad(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - (1 - c) * (1 - c);
}

export function RochasScrollRevealHero({
  shouldReduceMotion,
  onRevealStateChange,
  onOpenLocationExperience,
  heroHeader,
}: RochasScrollRevealHeroProps) {
  const runwayRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const wordRowRef = useRef<HTMLDivElement | null>(null);
  const leftWordRef = useRef<HTMLSpanElement | null>(null);
  const oSlotRef = useRef<HTMLSpanElement | null>(null);
  const rightWordRef = useRef<HTMLSpanElement | null>(null);

  const imgBoxRef = useRef<HTMLDivElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const oRingRef = useRef<HTMLSpanElement | null>(null);
  const scrollHintRef = useRef<HTMLDivElement | null>(null);
  const cornerTicksRef = useRef<HTMLDivElement | null>(null);

  const heroOverlayRef = useRef<HTMLDivElement | null>(null);
  const meltOverlayRef = useRef<HTMLDivElement | null>(null);
  const mapCtaWrapRef = useRef<HTMLDivElement | null>(null);

  const metricsRef = useRef<MeasuredMetrics>({
    stageW: 1440,
    stageH: 900,
    oInitX: 520,
    oInitY: 432,
    oRadius: 100,
    endRadius: 900,
    maxLetterTravelX: 1100,
  });

  const lastStateRef = useRef<{ complete: boolean; past: boolean }>({
    complete: false,
    past: false,
  });

  const applyFrameState = useCallback(
    (progress: number, exitProgress: number) => {
      const m = metricsRef.current;
      const p = clamp(progress, 0, 1);
      const ex = clamp(exitProgress, 0, 1);

      const viewportCenterX = m.stageW * 0.5;
      const viewportCenterY = m.stageH * 0.5;

      // 1. Center the O portal smoothly from its typographic slot -> dead-center of viewport
      const centerT = smoothstep(p / 0.3);
      const cx = m.oInitX + (viewportCenterX - m.oInitX) * centerT;
      const cy = m.oInitY + (viewportCenterY - m.oInitY) * centerT;

      // 2. Letters part immediately on initial scroll so the circular portal stays clear on all viewports
      const letterTravelProgress =
        p <= 0.25
          ? 0.34 * easeOutQuad(p / 0.25)
          : 0.34 + 0.66 * easeInOutCubic((p - 0.25) / 0.3);
      const travelX = m.maxLetterTravelX * letterTravelProgress;
      const wordShiftX = (viewportCenterX - m.oInitX) * centerT;
      const wordShiftY = (viewportCenterY - m.oInitY) * centerT;
      // Letters clear offscreen cleanly by 52% before the large portal expands past the viewport bounds
      const letterOpacity = p >= 0.38 ? clamp(1 - (p - 0.38) / 0.14, 0, 1) : 1;

      if (wordRowRef.current) {
        wordRowRef.current.style.transform = `translate3d(${wordShiftX.toFixed(
          1
        )}px, ${wordShiftY.toFixed(1)}px, 0)`;
        wordRowRef.current.style.opacity = letterOpacity.toFixed(3);
      }

      if (leftWordRef.current) {
        leftWordRef.current.style.transform = `translate3d(${(-travelX).toFixed(1)}px, 0, 0)`;
      }

      if (rightWordRef.current) {
        rightWordRef.current.style.transform = `translate3d(${travelX.toFixed(1)}px, 0, 0)`;
      }

      // 3. Four-phase circular radius expansion bounded cleanly inside parted letters during 0..54%
      const rPhase2Max = Math.min(m.oRadius * 1.32, m.stageW * 0.2);
      const rPhase3Max = Math.max(rPhase2Max * 1.15, Math.min(m.stageW, m.stageH) * 0.44);
      let radius: number;

      if (p <= 0.25) {
        const t = easeInOutCubic(p / 0.25);
        radius = m.oRadius + (rPhase2Max - m.oRadius) * t;
      } else if (p <= 0.58) {
        const t = easeInOutCubic((p - 0.25) / 0.33);
        radius = rPhase2Max + (rPhase3Max - rPhase2Max) * t;
      } else {
        const t = easeInOutCubic((p - 0.58) / 0.38);
        radius = rPhase3Max + (m.endRadius - rPhase3Max) * t;
      }

      if (imgBoxRef.current) {
        const clipVal =
          p >= 0.965
            ? 'none'
            : `circle(${radius.toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`;
        const styleWithPrefix = imgBoxRef.current.style as CSSStyleDeclaration & {
          webkitClipPath?: string;
        };
        styleWithPrefix.clipPath = clipVal;
        styleWithPrefix.webkitClipPath = clipVal;
      }

      // 4. Controlled reveal scale-up into 1.0 hero parity; stays sticky while next section scrolls over it
      if (imageRef.current) {
        const revealScale = shouldReduceMotion ? 1 : 0.9 + 0.1 * easeInOutCubic(p / 0.94);
        const exitScale = shouldReduceMotion ? 0 : ex * 0.06;
        const totalScale = revealScale + exitScale;
        imageRef.current.style.transformOrigin = '50% 50%';
        imageRef.current.style.transform = `scale(${totalScale.toFixed(4)})`;
      }

      // 5. Subtle initial ring around O + corner ticks + minimal scroll stem fade cleanly away
      if (oRingRef.current) {
        const ringAlpha = clamp(1 - p / 0.08, 0, 1);
        oRingRef.current.style.opacity = ringAlpha.toFixed(3);
      }

      if (cornerTicksRef.current) {
        const ticksAlpha = clamp(1 - p / 0.14, 0, 1);
        cornerTicksRef.current.style.opacity = ticksAlpha.toFixed(3);
      }

      if (scrollHintRef.current) {
        const hintAlpha = clamp(1 - p / 0.06, 0, 1);
        scrollHintRef.current.style.opacity = hintAlpha.toFixed(3);
      }

      // 6. Hero finishing chrome (Corner frame, bottom paper-melt gradient, Show on Map CTA, header)
      const chromeOpacity = smoothstep((p - 0.88) / 0.1);
      const isComplete = p >= 0.92;

      if (heroOverlayRef.current) {
        heroOverlayRef.current.style.opacity = chromeOpacity.toFixed(3);
        heroOverlayRef.current.style.pointerEvents = isComplete ? 'auto' : 'none';
        heroOverlayRef.current.style.visibility = chromeOpacity > 0.01 ? 'visible' : 'hidden';
      }

      if (mapCtaWrapRef.current) {
        const ctaLift = shouldReduceMotion ? 0 : (1 - chromeOpacity) * 14;
        mapCtaWrapRef.current.style.transform = `translate3d(0, ${ctaLift.toFixed(1)}px, 0)`;
      }

      if (meltOverlayRef.current) {
        const meltAlpha = chromeOpacity * (0.14 + ex * 0.55);
        meltOverlayRef.current.style.opacity = meltAlpha.toFixed(3);
      }

      const isPast = ex > 0.12;
      if (
        lastStateRef.current.complete !== isComplete ||
        lastStateRef.current.past !== isPast
      ) {
        lastStateRef.current = { complete: isComplete, past: isPast };
        onRevealStateChange(isComplete, isPast);
      }
    },
    [onRevealStateChange, shouldReduceMotion]
  );

  // Measure the circular O slot and stage bounds on resize AND webfont swap
  const measureGeometry = useCallback(() => {
    const stage = stageRef.current;
    const oSlot = oSlotRef.current;
    if (!stage || !oSlot) return;

    const stageRect = stage.getBoundingClientRect();
    const prevTransform = wordRowRef.current?.style.transform ?? '';
    const prevLeftTransform = leftWordRef.current?.style.transform ?? '';
    const prevRightTransform = rightWordRef.current?.style.transform ?? '';

    if (wordRowRef.current) wordRowRef.current.style.transform = 'translate3d(0, 0, 0)';
    if (leftWordRef.current) leftWordRef.current.style.transform = 'translate3d(0, 0, 0)';
    if (rightWordRef.current) rightWordRef.current.style.transform = 'translate3d(0, 0, 0)';

    const oRect = oSlot.getBoundingClientRect();

    if (wordRowRef.current) wordRowRef.current.style.transform = prevTransform;
    if (leftWordRef.current) leftWordRef.current.style.transform = prevLeftTransform;
    if (rightWordRef.current) rightWordRef.current.style.transform = prevRightTransform;

    const stageW = stageRect.width || window.innerWidth;
    const stageH = stageRect.height || window.innerHeight;
    const oInitX = oRect.left - stageRect.left + oRect.width * 0.5;
    const oInitY = oRect.top - stageRect.top + oRect.height * 0.5;
    // Inset ensures hero photo stays strictly inside the circular O ring across all DPRs
    const oRadius = Math.max(12, Math.min(oRect.width, oRect.height) * 0.5 - 1);
    const endRadius = Math.hypot(stageW * 0.5, stageH * 0.5) + 12;
    const maxLetterTravelX = Math.max(stageW * 0.78, 560);

    metricsRef.current = {
      stageW,
      stageH,
      oInitX,
      oInitY,
      oRadius,
      endRadius,
      maxLetterTravelX,
    };
  }, []);

  // Scroll + Resize + Font-Swap orchestration via rAF (useLayoutEffect avoids pre-paint flash)
  useLayoutEffect(() => {
    let rafId = 0;

    const updateFromScroll = () => {
      rafId = 0;
      const runway = runwayRef.current;
      const stage = stageRef.current;
      if (!runway || !stage) return;

      const rect = runway.getBoundingClientRect();
      const stageW = stage.clientWidth || window.innerWidth;
      const stageH = stage.clientHeight || window.innerHeight;
      if (
        Math.abs(stageW - metricsRef.current.stageW) > 0.5 ||
        Math.abs(stageH - metricsRef.current.stageH) > 0.5
      ) {
        measureGeometry();
      }
      const totalPinDistance = Math.max(1, runway.offsetHeight - stageH);
      const revealDistance = Math.max(1, totalPinDistance - stageH);
      const scrolled = -rect.top;

      const revealProgress = clamp(scrolled / revealDistance, 0, 1);
      const exitProgress =
        scrolled > revealDistance ? clamp((scrolled - revealDistance) / stageH, 0, 1) : 0;

      applyFrameState(revealProgress, exitProgress);
    };

    const scheduleUpdate = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateFromScroll);
    };

    const syncAll = () => {
      measureGeometry();
      updateFromScroll();
    };

    syncAll();

    const fonts = document.fonts;
    if (fonts) {
      fonts.ready.then(syncAll).catch(() => {});
      fonts.addEventListener('loadingdone', syncAll);
    }

    // Observe the stage, O slot, AND the word/letter spans so any webfont glyph-width change re-measures instantly
    const ro = new ResizeObserver(syncAll);
    if (stageRef.current) ro.observe(stageRef.current);
    if (wordRowRef.current) ro.observe(wordRowRef.current);
    if (leftWordRef.current) ro.observe(leftWordRef.current);
    if (oSlotRef.current) ro.observe(oSlotRef.current);
    if (rightWordRef.current) ro.observe(rightWordRef.current);

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', syncAll, { passive: true });
    window.addEventListener('orientationchange', syncAll, { passive: true });
    window.visualViewport?.addEventListener('resize', syncAll);
    window.addEventListener('load', syncAll);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      fonts?.removeEventListener('loadingdone', syncAll);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', syncAll);
      window.removeEventListener('orientationchange', syncAll);
      window.visualViewport?.removeEventListener('resize', syncAll);
      window.removeEventListener('load', syncAll);
    };
  }, [applyFrameState, measureGeometry]);

  return (
    <section
      ref={runwayRef}
      aria-label="Rochas Hotel Introduction and Hero"
      className="rochas-reveal-runway"
    >
      <div ref={stageRef} className="rochas-reveal-sticky">
        {/* LAYER 2: SINGLE SHARED HERO IMAGE (Clamped smoothly from circular O to full screen) */}
        <div ref={imgBoxRef} className="rochas-shared-hero-layer">
          <img
            ref={imageRef}
            src={HOTEL_MEDIA.hero}
            alt="Rochas Hotel exterior in Oshakati, Namibia"
            className="w-full h-full object-cover object-center will-change-transform"
          />

          {/* Existing paper melt gradient overlay at bottom edge */}
          <div
            ref={meltOverlayRef}
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#EFE6D5] via-[#EFE6D5]/30 to-[#241C1B]/15"
            style={{ opacity: 0 }}
            aria-hidden="true"
          />
        </div>

        {/* LAYER 4: UNIFIED PROPORTIONAL OPENING COMPOSITION */}
        <div className="rochas-frame-stage" aria-hidden="true">
          <div ref={cornerTicksRef} className="rochas-corner-ticks">
            <span className="rochas-corner-tick rochas-corner-tick--tl" />
            <span className="rochas-corner-tick rochas-corner-tick--tr" />
            <span className="rochas-corner-tick rochas-corner-tick--bl" />
            <span className="rochas-corner-tick rochas-corner-tick--br" />
          </div>

          <div className="rochas-word-anchor">
            <div ref={wordRowRef} className="rochas-word-row">
              <span ref={leftWordRef} className="rochas-letter-group">
                R
              </span>
              <span ref={oSlotRef} className="rochas-o-slot">
                <span ref={oRingRef} className="rochas-o-ring" />
              </span>
              <span ref={rightWordRef} className="rochas-letter-group">
                CHAS
              </span>
            </div>
          </div>

          <div ref={scrollHintRef} className="rochas-scroll-stem">
            <span className="rochas-scroll-dot" />
            <span className="rochas-scroll-line" />
          </div>
        </div>

        {/* LAYER 10: REVEALED WEBSITE HERO CHROME (Hidden during intro, fades in at 88-100%) */}
        <div
          ref={heroOverlayRef}
          className="absolute inset-0 z-20"
          style={{
            opacity: 0,
            pointerEvents: 'none',
            visibility: 'hidden',
          }}
        >
          {/* Revealed Hero Top Navigation Bar */}
          {heroHeader}

          {/* Restrained Makalani architectural corner framing */}
          <MakalaniCornerFrame
            color="#EFE6D5"
            accentColor="#B85335"
            className="inset-5 sm:inset-8"
          />

          {/* Centered Show on Map CTA Pill */}
          <div className="absolute bottom-10 sm:bottom-12 inset-x-0 z-20 flex justify-center pointer-events-none">
            <div ref={mapCtaWrapRef} className="pointer-events-auto">
              <button
                type="button"
                onClick={(e) => onOpenLocationExperience(e.currentTarget)}
                className="bg-[#EFE6D5]/92 backdrop-blur-md border border-[#381E22]/20 px-6 py-3 rounded-full flex items-center gap-3 text-xs font-semibold tracking-[0.2em] uppercase text-[#381E22] hover:bg-[#B85335] hover:text-[#EFE6D5] hover:border-[#B85335] transition-colors shadow-lg group cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C48B3B]"
              >
                <MapPin className="w-4 h-4 text-[#B85335] group-hover:text-[#EFE6D5]" />
                <span>SHOW ON MAP</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default RochasScrollRevealHero;
