/**
 * Rochas Hotel — Immersive Rooms Experience Page
 * Stage 1: Scroll-driven architectural hotel door opening & camera walkthrough
 *          into the generated En-Suite Guest Room (100% scroll-controlled & reversible).
 * Stage 2: Full-bleed WebGL Liquid Glass Room Gallery matching the exact
 *          HospitalityShowcase transitions, split left/right circular PREV/NEXT
 *          cursor, mobile controls, and single dark-apple-glass verified details card.
 */

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  DoorOpen,
  Maximize2,
  RotateCcw,
} from 'lucide-react';
import { HOTEL_DOOR_IMAGE, ROCHAS_ROOMS } from '../data/rooms';
import { MakalaniCornerFrame, MakalaniPattern, OndelelaBorder } from './CulturalPatterns';
import { WebGLGlassTransitionCanvas } from './WebGLGlassTransitionCanvas';
import { LightboxItem } from './LightboxModal';

export interface RoomsExperiencePageProps {
  onBookRoom: (roomName: string) => void;
  onOpenLightbox: (items: LightboxItem[], startIndex: number) => void;
}

const AUTO_ADVANCE_MS = 8500;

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

export function RoomsExperiencePage({
  onBookRoom,
  onOpenLightbox,
}: RoomsExperiencePageProps) {
  const shouldReduceMotion = useReducedMotion();

  const runwayRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dollyRef = useRef<HTMLDivElement>(null);
  const leftDoorRef = useRef<HTMLDivElement>(null);
  const rightDoorRef = useRef<HTMLDivElement>(null);
  const leftDoorShadeRef = useRef<HTMLDivElement>(null);
  const rightDoorShadeRef = useRef<HTMLDivElement>(null);
  const jambGlowRef = useRef<HTMLDivElement>(null);
  const centerSeamRef = useRef<HTMLDivElement>(null);
  const roomParallaxRef = useRef<HTMLDivElement>(null);
  const corridorDimRef = useRef<HTMLDivElement>(null);
  const introPromptRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const doorLayerRef = useRef<HTMLDivElement>(null);
  const galleryChromeRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [enteredGallery, setEnteredGallery] = useState(false);
  const [hoverSide, setHoverSide] = useState<'left' | 'right' | null>(null);
  const [isPointerFine, setIsPointerFine] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const enteredRef = useRef(false);

  // Smooth spring coordinates for desktop circular PREV / NEXT cursor badge
  const rawCursorX = useMotionValue(-200);
  const rawCursorY = useMotionValue(-200);
  const springCursorX = useSpring(rawCursorX, { stiffness: 460, damping: 34, mass: 0.4 });
  const springCursorY = useSpring(rawCursorY, { stiffness: 460, damping: 34, mass: 0.4 });
  const cursorX = shouldReduceMotion ? rawCursorX : springCursorX;
  const cursorY = shouldReduceMotion ? rawCursorY : springCursorY;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(any-pointer: fine)');
    const update = () => setIsPointerFine(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const totalRooms = ROCHAS_ROOMS.length;
  const activeRoom = ROCHAS_ROOMS[activeIndex] || ROCHAS_ROOMS[0];
  const prevRoom = ROCHAS_ROOMS[(activeIndex - 1 + totalRooms) % totalRooms];
  const nextRoom = ROCHAS_ROOMS[(activeIndex + 1) % totalRooms];

  const roomImages = useMemo(() => ROCHAS_ROOMS.map((r) => r.image), []);

  const roomLightboxItems: LightboxItem[] = useMemo(
    () =>
      ROCHAS_ROOMS.map((r) => ({
        src: r.image,
        title: `${r.code} · ${r.name}`,
        subtitle: r.imageCaption,
      })),
    []
  );

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + totalRooms) % totalRooms);
  }, [totalRooms]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % totalRooms);
  }, [totalRooms]);

  // Helper to glide straight into the open room gallery OR scroll back out to closed doors
  const scrollToDoorProgress = useCallback(
    (targetProgress: number) => {
      const runway = runwayRef.current;
      if (!runway) return;
      const stageH = window.innerHeight || 900;
      const scrollMax = Math.max(1, runway.offsetHeight - stageH);
      const top = runway.offsetTop + scrollMax * clamp(targetProgress, 0, 1);
      window.scrollTo({
        top,
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
      });
    },
    [shouldReduceMotion]
  );

  // Scroll-driven reversible full-viewport double door opening & camera walkthrough kinematics
  const applyDoorProgress = useCallback((rawProgress: number) => {
    const p = clamp(rawProgress, 0, 1);

    // 1. Both full-viewport door wings swing gracefully INWARD into the room (-Z) from p=0 -> p=0.66
    // Left door (left hinge): +rotateY pushes center right edge inward (-Z)
    // Right door (right hinge): -rotateY pushes center left edge inward (-Z)
    const swingT = easeInOutCubic(p / 0.66);
    const leftAngle = 98 * swingT;
    const rightAngle = -98 * swingT;

    if (leftDoorRef.current) {
      leftDoorRef.current.style.transform = `rotateY(${leftAngle.toFixed(2)}deg)`;
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.style.transform = `rotateY(${rightAngle.toFixed(2)}deg)`;
    }

    // Subtle directional wood darkening as doors turn into the room
    const turnShade = (0.04 + swingT * 0.52).toFixed(3);
    if (leftDoorShadeRef.current) {
      leftDoorShadeRef.current.style.opacity = turnShade;
    }
    if (rightDoorShadeRef.current) {
      rightDoorShadeRef.current.style.opacity = turnShade;
    }

    // Center meeting seam fades away immediately as doors unlatch
    if (centerSeamRef.current) {
      centerSeamRef.current.style.opacity = clamp(1 - p / 0.05, 0, 1).toFixed(3);
    }

    // 2. Warm interior room light blooms down the parting center gap (0 -> 0.45)
    const crackAlpha =
      p <= 0.16 ? smoothstep(p / 0.14) : 1 - smoothstep((p - 0.18) / 0.34);
    if (jambGlowRef.current) {
      jambGlowRef.current.style.opacity = (crackAlpha * 0.92).toFixed(3);
    }

    // 3. Camera moves smoothly forward through the doorway as the doors part (0.14 -> 0.88)
    const dollyT = easeInOutCubic((p - 0.14) / 0.74);
    const doorDollyScale = 1 + dollyT * 0.42;
    const doorLayerAlpha = p >= 0.7 ? clamp(1 - (p - 0.7) / 0.18, 0, 1) : 1;

    if (dollyRef.current) {
      dollyRef.current.style.transform = `scale(${doorDollyScale.toFixed(4)})`;
    }
    if (doorLayerRef.current) {
      doorLayerRef.current.style.opacity = doorLayerAlpha.toFixed(3);
      doorLayerRef.current.style.visibility = doorLayerAlpha > 0.01 ? 'visible' : 'hidden';
    }

    // Underlying room glides gently forward from 0.93 -> 1.0 parity as you walk in
    if (roomParallaxRef.current) {
      const roomScale = 0.93 + 0.07 * easeInOutCubic(p / 0.92);
      roomParallaxRef.current.style.transform = `scale(${roomScale.toFixed(4)})`;
    }

    // Room ambient dim brightens smoothly from warm threshold -> full crisp room luminance
    const interiorShadeAlpha = 0.42 * (1 - smoothstep(p / 0.56));
    if (corridorDimRef.current) {
      corridorDimRef.current.style.opacity = interiorShadeAlpha.toFixed(3);
    }

    // 4. Introductory prompt & scroll stem fade smoothly on first scroll gesture
    const introFade = clamp(1 - p / 0.14, 0, 1);
    if (introPromptRef.current) {
      introPromptRef.current.style.opacity = introFade.toFixed(3);
    }
    if (scrollHintRef.current) {
      scrollHintRef.current.style.opacity = introFade.toFixed(3);
      scrollHintRef.current.style.pointerEvents = introFade > 0.08 ? 'auto' : 'none';
    }

    // 5. Gallery controls & verified details glassmorphism card fade cleanly in (0.80 -> 0.94)
    const galleryAlpha = smoothstep((p - 0.8) / 0.14);
    const isInside = p >= 0.88;

    if (galleryChromeRef.current) {
      galleryChromeRef.current.style.opacity = galleryAlpha.toFixed(3);
      galleryChromeRef.current.style.pointerEvents = isInside ? 'auto' : 'none';
      galleryChromeRef.current.style.visibility = galleryAlpha > 0.01 ? 'visible' : 'hidden';
    }

    if (enteredRef.current !== isInside) {
      enteredRef.current = isInside;
      setEnteredGallery(isInside);
      if (!isInside) setHoverSide(null);
    }
  }, []);

  // Ensure Rooms page always starts squarely at scrollY = 0 facing the closed hotel door
  useLayoutEffect(() => {
    document.body.style.overflow = '';
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });

    let rafId = 0;

    const updateFrame = () => {
      rafId = 0;
      const runway = runwayRef.current;
      if (!runway) return;

      const stageH = window.innerHeight || 900;
      const rect = runway.getBoundingClientRect();
      const scrollRange = Math.max(1, rect.height - stageH);
      const progress = clamp(-rect.top / scrollRange, 0, 1);
      applyDoorProgress(progress);
    };

    const scheduleFrame = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateFrame);
      }
    };

    // Initial synchronous draw + next frame draw to guarantee clean scroll=0 framing
    applyDoorProgress(0);
    const initRaf = requestAnimationFrame(updateFrame);
    window.addEventListener('scroll', scheduleFrame, { passive: true });
    window.addEventListener('resize', scheduleFrame);

    return () => {
      cancelAnimationFrame(initRaf);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleFrame);
      window.removeEventListener('resize', scheduleFrame);
    };
  }, [applyDoorProgress]);

  // Gentle auto-advance only after visitor is inside the room gallery and not hovering/transitioning
  useEffect(() => {
    if (!enteredGallery || shouldReduceMotion || isPaused || isTransitioning) {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = 'scaleX(0)';
      }
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const ratio = Math.min(1, elapsed / AUTO_ADVANCE_MS);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
      }
      if (ratio >= 1) {
        goNext();
        return;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [enteredGallery, activeIndex, shouldReduceMotion, isPaused, isTransitioning, goNext]);

  // Track circular PREV / NEXT mouse cursor inside active room gallery
  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enteredGallery) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    rawCursorX.set(relX);
    rawCursorY.set(relY);

    const targetEl = e.target as HTMLElement | null;
    if (targetEl?.closest('[data-foreground-control="true"]')) {
      if (hoverSide !== null) setHoverSide(null);
      return;
    }

    const nextSide = relX < rect.width / 2 ? 'left' : 'right';
    if (hoverSide !== nextSide) {
      setHoverSide(nextSide);
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!enteredGallery) return;
    setHoverSide(null);
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!enteredGallery || touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!enteredGallery) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  return (
    <section
      ref={runwayRef}
      aria-label="Rochas Hotel Rooms Experience"
      className="relative w-full h-[225dvh] bg-[#191413] text-[#EFE6D5]"
    >
      <div
        ref={stageRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseMove={handleStageMouseMove}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => {
          setIsPaused(false);
          setHoverSide(null);
        }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="sticky top-0 w-full h-[100dvh] overflow-hidden select-none focus:outline-none"
      >
        {/* ================================================================ */}
        {/* LAYER 1: GENERATED HOTEL ROOM PHOTOGRAPH & WEBGL LIQUID CANVAS   */}
        {/* ================================================================ */}
        <div
          ref={roomParallaxRef}
          className="absolute inset-0 z-10 will-change-transform"
          style={{ transform: 'scale(0.93)', transformOrigin: '50% 50%' }}
        >
          <WebGLGlassTransitionCanvas
            images={roomImages}
            activeIndex={activeIndex}
            fallbackAlt={activeRoom.imageAlt}
            onTransitionStateChange={setIsTransitioning}
          />
          {/* Subtle dim inside doorway before walking into sunlit room */}
          <div
            ref={corridorDimRef}
            className="pointer-events-none absolute inset-0 bg-[#140F0E]"
            style={{ opacity: 0.42 }}
            aria-hidden="true"
          />
        </div>

        {/* ================================================================ */}
        {/* LAYER 2: IMMERSIVE ROOM GALLERY (Exact HospitalityShowcase UX)   */}
        {/* ================================================================ */}
        <div
          ref={galleryChromeRef}
          aria-hidden={!enteredGallery || undefined}
          className="absolute inset-0 z-20"
          style={{
            opacity: 0,
            pointerEvents: 'none',
            visibility: 'hidden',
          }}
        >
          <MakalaniPattern
            color="#EFE6D5"
            secondaryColor="#B85335"
            opacity={0.03}
            scale={1.3}
            className="inset-0 pointer-events-none"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#161213]/88 via-[#241C1B]/22 to-[#161213]/30"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#161213]/72 via-[#161213]/15 to-transparent"
            aria-hidden="true"
          />

          <MakalaniCornerFrame
            color="#EFE6D5"
            accentColor={activeRoom.accentColor}
            className="inset-4 sm:inset-8 opacity-65 pointer-events-none"
          />

          {/* Invisible Split Left / Right Click Zones (Desktop) */}
          <div className="hidden md:grid grid-cols-2 absolute inset-0 z-10">
            <button
              type="button"
              onClick={goPrev}
              onMouseEnter={() => setHoverSide('left')}
              aria-label={`Previous room: ${prevRoom.name}`}
              className="w-full h-full bg-transparent cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#C48B3B]"
            />
            <button
              type="button"
              onClick={goNext}
              onMouseEnter={() => setHoverSide('right')}
              aria-label={`Next room: ${nextRoom.name}`}
              className="w-full h-full bg-transparent cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#C48B3B]"
            />
          </div>

          {/* Enlarged Circular Cursor Indicator with Centered PREV / NEXT Text */}
          {isPointerFine && enteredGallery && (
            <motion.div
              style={{
                x: cursorX,
                y: cursorY,
              }}
              animate={{
                opacity: hoverSide ? 1 : 0,
                scale: hoverSide ? 1 : 0.85,
              }}
              transition={{ duration: shouldReduceMotion ? 0.05 : 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute top-0 left-0 z-40"
              aria-hidden="true"
            >
              <div className="-translate-x-1/2 -translate-y-1/2 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#241C1B]/86 border border-[#EFE6D5]/60 ring-1 ring-[#B85335]/45 ring-offset-2 ring-offset-transparent shadow-[0_18px_40px_rgba(0,0,0,0.48)] flex flex-col items-center justify-center text-center gap-0.5 select-none px-2">
                {hoverSide === 'left' ? (
                  <>
                    <ArrowLeft className="w-3.5 h-3.5 text-[#B85335]" />
                    <span className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#EFE6D5] leading-none">
                      PREV
                    </span>
                    <span className="text-[8.5px] font-serif tracking-[0.14em] uppercase text-[#C48B3B] leading-tight mt-0.5 line-clamp-1">
                      {prevRoom.code} · {prevRoom.name}
                    </span>
                  </>
                ) : (
                  <>
                    <ArrowRight className="w-3.5 h-3.5 text-[#B85335]" />
                    <span className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#EFE6D5] leading-none">
                      NEXT
                    </span>
                    <span className="text-[8.5px] font-serif tracking-[0.14em] uppercase text-[#C48B3B] leading-tight mt-0.5 line-clamp-1">
                      {nextRoom.code} · {nextRoom.name}
                    </span>
                  </>
                )}
              </div>
            </motion.div>
          )}

          {/* Editorial Presentation Frame (Top-padded cleanly below fixed navbar pill) */}
          <div className="relative z-20 pointer-events-none h-full flex flex-col justify-between max-w-7xl mx-auto px-6 sm:px-10 pt-24 sm:pt-28 pb-7 sm:pb-10">
            {/* TOP STRIP: Room Index + Door Replay + Mobile Arrows + Inspect Photo */}
            <div className="flex items-center justify-between gap-4">
              <div
                data-foreground-control="true"
                className="pointer-events-auto flex items-center gap-3 text-xs tracking-[0.22em] uppercase"
                onMouseEnter={() => setHoverSide(null)}
              >
                <span className="font-serif text-base sm:text-lg text-[#EFE6D5] tabular-nums">
                  {activeRoom.code}
                  <span className="text-[#EFE6D5]/45 mx-1.5">/</span>
                  <span className="text-[#EFE6D5]/60">0{totalRooms}</span>
                </span>
                <span className="text-[#EFE6D5]/30 hidden sm:inline" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#C48B3B] font-semibold hidden sm:inline">
                  Rooms &amp; Stay
                </span>
              </div>

              <div
                data-foreground-control="true"
                className="pointer-events-auto flex items-center gap-2 sm:gap-2.5"
                onMouseEnter={() => setHoverSide(null)}
              >
                <button
                  type="button"
                  onClick={() => scrollToDoorProgress(0)}
                  aria-label="Step back out to hotel entrance door"
                  className="min-h-[42px] px-3.5 py-2 rounded-full bg-[#241C1B]/78 border border-[#EFE6D5]/22 text-[#EFE6D5]/85 text-[10.5px] font-semibold tracking-[0.18em] uppercase hover:bg-[#381E22] hover:text-[#EFE6D5] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#C48B3B]" />
                  <span className="hidden md:inline">Door Entrance</span>
                </button>

                <div className="flex items-center gap-2 md:hidden">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label={`Previous room (${prevRoom.name})`}
                    className="w-11 h-11 rounded-full bg-[#241C1B]/85 border border-[#EFE6D5]/28 text-[#EFE6D5] flex items-center justify-center hover:bg-[#B85335] hover:border-[#B85335] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label={`Next room (${nextRoom.name})`}
                    className="w-11 h-11 rounded-full bg-[#241C1B]/85 border border-[#EFE6D5]/28 text-[#EFE6D5] flex items-center justify-center hover:bg-[#B85335] hover:border-[#B85335] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenLightbox(roomLightboxItems, activeIndex)}
                  aria-label={`Inspect ${activeRoom.name} photograph fullscreen`}
                  className="min-h-[42px] px-4 py-2 rounded-full bg-[#241C1B]/80 border border-[#EFE6D5]/25 text-[#EFE6D5] text-[11px] font-semibold tracking-[0.18em] uppercase hover:bg-[#B85335] hover:border-[#B85335] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Inspect Photo</span>
                </button>
              </div>
            </div>

            {/* BOTTOM SYNCED ROOM COPY + GLASSMORPHISM VERIFIED DETAILS CARD + RAIL */}
            <div className="space-y-5 sm:space-y-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeRoom.id}
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -12 }}
                  transition={{
                    duration: shouldReduceMotion ? 0.05 : 0.65,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end"
                >
                  {/* Left 7 Cols: Room Heading, Verified Copy & Book Action */}
                  <div className="lg:col-span-7 space-y-3 sm:space-y-4">
                    <div className="flex items-center gap-3">
                      <OndelelaBorder variant="accent" />
                      <span className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#C48B3B]">
                        {activeRoom.kicker}
                      </span>
                    </div>

                    <h1 className="font-serif font-medium uppercase text-[clamp(2.25rem,5.4vw,4.75rem)] leading-[0.94] tracking-[-0.02em] text-[#EFE6D5] text-balance">
                      {activeRoom.name}
                    </h1>

                    <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#EFE6D5]/92 text-balance">
                      {activeRoom.subtitle}
                    </h2>

                    <p className="text-sm sm:text-base text-[#EFE6D5]/82 font-light leading-relaxed max-w-[56ch]">
                      {activeRoom.description}
                    </p>

                    <div
                      data-foreground-control="true"
                      className="pointer-events-auto pt-2 flex flex-wrap items-center gap-5"
                      onMouseEnter={() => setHoverSide(null)}
                    >
                      <button
                        type="button"
                        onClick={() => onBookRoom(activeRoom.name)}
                        className="min-h-[44px] bg-[#B85335] text-[#EFE6D5] px-7 py-3 rounded-full text-xs font-semibold tracking-[0.2em] uppercase hover:bg-[#9E3B4B] transition-colors inline-flex items-center gap-2.5 shadow-lg cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C48B3B]"
                      >
                        <span>Book This Room</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>

                      <p className="text-[11px] text-[#EFE6D5]/65 leading-relaxed max-w-xs">
                        {activeRoom.notice}
                      </p>
                    </div>
                  </div>

                  {/* Right 5 Cols: Single Glassmorphism Card For Verified Details Only */}
                  <div
                    data-foreground-control="true"
                    onMouseEnter={() => setHoverSide(null)}
                    className="pointer-events-auto lg:col-span-5 dark-apple-glass rounded-2xl p-5 sm:p-6 space-y-3"
                  >
                    <OndelelaBorder variant="subtle" opacity={0.75} />
                    <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#C48B3B] block pt-0.5">
                      Verified Details
                    </span>
                    <div className="divide-y divide-[#EFE6D5]/14">
                      {activeRoom.verifiedDetails.map((item) => (
                        <div
                          key={item.label}
                          className="py-2 flex items-baseline justify-between gap-4"
                        >
                          <span className="font-serif text-sm sm:text-base text-[#EFE6D5] flex items-center gap-2.5 shrink-0">
                            <span
                              className="w-1.5 h-1.5 rotate-45 inline-block"
                              style={{ backgroundColor: activeRoom.accentColor }}
                              aria-hidden="true"
                            />
                            {item.label}
                          </span>
                          <span className="text-xs text-[#EFE6D5]/78 text-right font-light">
                            {item.detail}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Bottom Room Switcher Rail with Preserved Terracotta Progress Hairline */}
              <nav
                data-foreground-control="true"
                aria-label="Room views navigation"
                onMouseEnter={() => setHoverSide(null)}
                className="pointer-events-auto grid grid-cols-3 gap-3 sm:gap-6 pt-3 border-t border-[#EFE6D5]/15"
              >
                {ROCHAS_ROOMS.map((room, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-current={isActive ? 'true' : undefined}
                      className="text-left pt-2 pb-1 group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C48B3B]"
                    >
                      <div className="w-full h-[2px] bg-[#EFE6D5]/20 mb-2.5 relative overflow-hidden">
                        {isActive && (
                          <div
                            ref={progressBarRef}
                            className="absolute inset-0 bg-[#B85335] origin-left"
                            style={{ transform: shouldReduceMotion ? 'scaleX(1)' : 'scaleX(0)' }}
                          />
                        )}
                      </div>

                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className={`font-serif text-xs sm:text-base tracking-[0.1em] uppercase transition-colors truncate ${
                            isActive
                              ? 'text-[#EFE6D5]'
                              : 'text-[#EFE6D5]/50 group-hover:text-[#EFE6D5]/85'
                          }`}
                        >
                          {room.name}
                        </span>
                        <span
                          className={`hidden sm:inline text-[10px] tracking-[0.18em] tabular-nums transition-colors ${
                            isActive ? 'text-[#C48B3B]' : 'text-[#EFE6D5]/35'
                          }`}
                        >
                          {room.code}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 z-30 pointer-events-none">
            <OndelelaBorder variant="subtle" opacity={0.85} />
          </div>
        </div>

        {/* ================================================================ */}
        {/* LAYER 3: FULL-VIEWPORT HOTEL DOUBLE DOORS & SCROLL WALKTHROUGH   */}
        {/* ================================================================ */}
        <div
          ref={doorLayerRef}
          className="absolute inset-0 z-30 pointer-events-none overflow-hidden"
        >
          {/* Full-screen camera dolly frame */}
          <div
            ref={dollyRef}
            className="relative w-full h-full will-change-transform"
            style={{ transformOrigin: '50% 50%' }}
          >
            {/* Perimeter dark hardwood door casing + bottom brass threshold */}
            <div className="relative w-full h-full border-[8px] sm:border-[12px] border-[#261712] shadow-[inset_0_0_40px_rgba(0,0,0,0.65)]">
              <div
                className="pointer-events-none absolute bottom-0 inset-x-0 h-[4px] bg-gradient-to-r from-[#6E5028] via-[#C48B3B] to-[#6E5028] opacity-80 z-20"
                aria-hidden="true"
              />

              {/* 3D Perspective Stage spanning entire 100vw x 100dvh */}
              <div
                className="relative w-full h-full grid grid-cols-2"
                style={{
                  perspective: '1450px',
                  perspectiveOrigin: '50% 50%',
                }}
              >
                {/* Warm sunlit light blooming along the vertical center parting seam */}
                <div
                  ref={jambGlowRef}
                  className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-24 bg-gradient-to-r from-transparent via-[#EFE6D5]/80 to-transparent blur-[8px] z-20"
                  style={{ opacity: 0 }}
                  aria-hidden="true"
                />

                {/* Architectural center meeting stile when closed */}
                <div
                  ref={centerSeamRef}
                  className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[3px] bg-gradient-to-b from-[#1A100C] via-[#0F0907] to-[#1A100C] shadow-[0_0_12px_rgba(0,0,0,0.85)] z-30"
                  aria-hidden="true"
                />

                {/* LEFT HOTEL DOOR WING (hinged on left screen edge, swings inward via +rotateY) */}
                <div
                  ref={leftDoorRef}
                  className="relative w-full h-full overflow-hidden border-r border-[#C48B3B]/25 bg-[#3A231B] will-change-transform"
                  style={{
                    transformOrigin: 'left center',
                    transformStyle: 'preserve-3d',
                  }}
                >
                  <img
                    src={HOTEL_DOOR_IMAGE}
                    alt="Rochas Hotel hardwood double entrance door left wing"
                    className="w-full h-full object-cover object-[72%_center] scale-[1.12]"
                  />

                  {/* Subtle hinge turning shade */}
                  <div
                    ref={leftDoorShadeRef}
                    className="pointer-events-none absolute inset-0 bg-[#120B08]"
                    style={{ opacity: 0.04 }}
                    aria-hidden="true"
                  />

                  {/* Left Brushed Brass Hinges */}
                  <div
                    className="absolute left-0 top-[14%] w-1.5 h-10 bg-gradient-to-b from-[#D5B47A] via-[#8F6A32] to-[#D5B47A] rounded-r-sm opacity-90"
                    aria-hidden="true"
                  />
                  <div
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-10 bg-gradient-to-b from-[#D5B47A] via-[#8F6A32] to-[#D5B47A] rounded-r-sm opacity-90"
                    aria-hidden="true"
                  />
                  <div
                    className="absolute left-0 bottom-[14%] w-1.5 h-10 bg-gradient-to-b from-[#D5B47A] via-[#8F6A32] to-[#D5B47A] rounded-r-sm opacity-90"
                    aria-hidden="true"
                  />
                </div>

                {/* RIGHT HOTEL DOOR WING (hinged on right screen edge, swings inward via -rotateY) */}
                <div
                  ref={rightDoorRef}
                  className="relative w-full h-full overflow-hidden border-l border-[#C48B3B]/25 bg-[#3A231B] will-change-transform"
                  style={{
                    transformOrigin: 'right center',
                    transformStyle: 'preserve-3d',
                  }}
                >
                  <img
                    src={HOTEL_DOOR_IMAGE}
                    alt="Rochas Hotel hardwood double entrance door right wing"
                    className="w-full h-full object-cover object-[72%_center] scale-x-[-1.12] scale-y-[1.12]"
                  />

                  {/* Subtle hinge turning shade */}
                  <div
                    ref={rightDoorShadeRef}
                    className="pointer-events-none absolute inset-0 bg-[#120B08]"
                    style={{ opacity: 0.04 }}
                    aria-hidden="true"
                  />

                  {/* Right Brushed Brass Hinges */}
                  <div
                    className="absolute right-0 top-[14%] w-1.5 h-10 bg-gradient-to-b from-[#D5B47A] via-[#8F6A32] to-[#D5B47A] rounded-l-sm opacity-90"
                    aria-hidden="true"
                  />
                  <div
                    className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-10 bg-gradient-to-b from-[#D5B47A] via-[#8F6A32] to-[#D5B47A] rounded-l-sm opacity-90"
                    aria-hidden="true"
                  />
                  <div
                    className="absolute right-0 bottom-[14%] w-1.5 h-10 bg-gradient-to-b from-[#D5B47A] via-[#8F6A32] to-[#D5B47A] rounded-l-sm opacity-90"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Quiet Top Introductory Caption (fades smoothly on first scroll) */}
          <div
            ref={introPromptRef}
            className="pointer-events-none absolute top-[15dvh] sm:top-[13dvh] inset-x-0 text-center px-6 z-40 drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)]"
          >
            <span className="text-[10.5px] font-semibold tracking-[0.28em] uppercase text-[#C48B3B] block mb-1">
              Oshakati · Accommodation
            </span>
            <p className="font-serif text-xl sm:text-2xl tracking-[0.08em] uppercase text-[#EFE6D5]">
              Step Inside Your Room
            </p>
          </div>

          {/* Minimal Scroll Cue + Direct Tap-To-Enter Trigger */}
          <div
            ref={scrollHintRef}
            className="pointer-events-auto absolute bottom-6 sm:bottom-8 inset-x-0 flex flex-col items-center gap-3 z-40"
          >
            <button
              type="button"
              onClick={() => scrollToDoorProgress(1)}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#241C1B]/82 backdrop-blur-md border border-[#EFE6D5]/28 text-[10.5px] font-semibold tracking-[0.22em] uppercase text-[#EFE6D5]/95 hover:bg-[#B85335] hover:border-[#B85335] transition-colors cursor-pointer shadow-lg"
            >
              <DoorOpen className="w-3.5 h-3.5 text-[#C48B3B]" />
              <span>Scroll To Open Doors</span>
            </button>
            <div className="flex flex-col items-center gap-1" aria-hidden="true">
              <span className="rochas-scroll-dot" />
              <span className="rochas-scroll-line" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
