/**
 * Immersive Hospitality Showcase (SLEEP · EAT · MEET · PLAY)
 * Combines Vineyard-inspired full-bleed split left/right hover navigation,
 * cursor-following PREVIOUS/NEXT indicators, touch swipe + mobile arrows,
 * and Rochas Hotel's preserved WebGL Liquid Glass transition + Namibian identity.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { HOSPITALITY_CHAPTERS, HospitalityChapter } from '../data/hospitalityCategories';
import { MakalaniCornerFrame, MakalaniPattern, OndelelaBorder } from './CulturalPatterns';
import { WebGLGlassTransitionCanvas } from './WebGLGlassTransitionCanvas';

export interface HospitalityShowcaseProps {
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  onBookService: (service: HospitalityChapter['bookingService']) => void;
  onOpenRestaurantMenu: () => void;
  onOpenLightbox: (index: number) => void;
  onOpenRoomsPage?: () => void;
}

const AUTO_ADVANCE_MS = 7500;

export function HospitalityShowcase({
  activeIndex,
  onSelectIndex,
  onBookService,
  onOpenRestaurantMenu,
  onOpenLightbox,
  onOpenRoomsPage,
}: HospitalityShowcaseProps) {
  const shouldReduceMotion = useReducedMotion();
  const stageRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const [hoverSide, setHoverSide] = useState<'left' | 'right' | null>(null);
  const [isPointerFine, setIsPointerFine] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Smooth spring coordinates for desktop cursor-following badge (zero React re-renders on move)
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

  const chapters = HOSPITALITY_CHAPTERS;
  const totalChapters = chapters.length;
  const activeChapter = chapters[activeIndex] || chapters[0];
  const prevChapter = chapters[(activeIndex - 1 + totalChapters) % totalChapters];
  const nextChapter = chapters[(activeIndex + 1) % totalChapters];

  const chapterImages = useMemo(() => chapters.map((c) => c.image), [chapters]);

  const goPrev = useCallback(() => {
    onSelectIndex((activeIndex - 1 + totalChapters) % totalChapters);
  }, [activeIndex, totalChapters, onSelectIndex]);

  const goNext = useCallback(() => {
    onSelectIndex((activeIndex + 1) % totalChapters);
  }, [activeIndex, totalChapters, onSelectIndex]);

  // Auto-advance timer with progress hairline (pauses smoothly when hovered, focused, or transitioning)
  useEffect(() => {
    if (shouldReduceMotion || isPaused || isTransitioning) {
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
  }, [activeIndex, shouldReduceMotion, isPaused, isTransitioning, goNext]);

  // Update cursor-following badge position and active left/right side whenever mouse moves
  const handleStageMouseMove = (e: React.MouseEvent<HTMLElement>) => {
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

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    setHoverSide(null);
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    // Trigger chapter navigation only on deliberate horizontal swipe
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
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
      id="hospitality"
      ref={stageRef}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="Rochas Hotel Hospitality Experiences: Sleep, Eat, Meet, Play"
      onKeyDown={handleKeyDown}
      onMouseMove={handleStageMouseMove}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        setHoverSide(null);
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full min-h-[100dvh] lg:h-[94dvh] lg:min-h-[760px] lg:max-h-[960px] bg-[#241C1B] text-[#EFE6D5] overflow-hidden select-none focus:outline-none"
    >
      {/* Hidden semantic anchor alias so legacy #accommodation links scroll directly here */}
      <span id="accommodation" className="sr-only" aria-hidden="true" />

      {/* Top Ondelela textile seam */}
      <div className="absolute top-0 left-0 right-0 z-30 pointer-events-none">
        <OndelelaBorder variant="band" opacity={0.92} />
      </div>

      {/* LAYER 1: PRESERVED WEBGL LIQUID-GLASS CANVAS */}
      <WebGLGlassTransitionCanvas
        images={chapterImages}
        activeIndex={activeIndex}
        fallbackAlt={activeChapter.imageAlt}
        onTransitionStateChange={setIsTransitioning}
      />

      {/* Restrained subtle Makalani weave tint & editorial gradient scrim */}
      <MakalaniPattern
        color="#EFE6D5"
        secondaryColor="#B85335"
        opacity={0.03}
        scale={1.3}
        className="inset-0 z-10 pointer-events-none"
      />
      <div
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#161213]/88 via-[#241C1B]/22 to-[#161213]/25"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-[#161213]/72 via-[#161213]/15 to-transparent"
        aria-hidden="true"
      />

      {/* Restrained Makalani corner architectural markers */}
      <MakalaniCornerFrame
        color="#EFE6D5"
        accentColor={activeChapter.accentColor}
        className="inset-4 sm:inset-8 opacity-65 z-10"
      />

      {/* LAYER 2: VINEYARD-STYLE INVISIBLE SPLIT LEFT / RIGHT CLICK ZONES (Native cursor kept visible) */}
      <div className="hidden md:grid grid-cols-2 absolute inset-0 z-20">
        <button
          type="button"
          onClick={goPrev}
          onMouseEnter={() => setHoverSide('left')}
          aria-label={`Previous chapter: ${prevChapter.heading}`}
          className="w-full h-full bg-transparent cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#C48B3B]"
        />
        <button
          type="button"
          onClick={goNext}
          onMouseEnter={() => setHoverSide('right')}
          aria-label={`Next chapter: ${nextChapter.heading}`}
          className="w-full h-full bg-transparent cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#C48B3B]"
        />
      </div>

      {/* DESKTOP ENLARGED CIRCULAR CURSOR INDICATOR WITH CENTERED PREV / NEXT TEXT */}
      {isPointerFine && (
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
          <div className="-translate-x-1/2 -translate-y-1/2 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#241C1B]/86 border border-[#EFE6D5]/60 ring-1 ring-[#B85335]/45 ring-offset-2 ring-offset-transparent shadow-[0_18px_40px_rgba(0,0,0,0.48)] flex flex-col items-center justify-center text-center gap-0.5 select-none">
            {hoverSide === 'left' ? (
              <>
                <ArrowLeft className="w-3.5 h-3.5 text-[#B85335]" />
                <span className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#EFE6D5] leading-none">
                  PREV
                </span>
                <span className="text-[9px] font-serif tracking-[0.18em] uppercase text-[#C48B3B] leading-none mt-0.5">
                  {prevChapter.heading}
                </span>
              </>
            ) : (
              <>
                <ArrowRight className="w-3.5 h-3.5 text-[#B85335]" />
                <span className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#EFE6D5] leading-none">
                  NEXT
                </span>
                <span className="text-[9px] font-serif tracking-[0.18em] uppercase text-[#C48B3B] leading-none mt-0.5">
                  {nextChapter.heading}
                </span>
              </>
            )}
          </div>
        </motion.div>
      )}

      {/* LAYER 3: EDITORIAL PRESENTATION FRAME (Pointers pass through non-button areas to split zones) */}
      <div className="relative z-30 pointer-events-none h-full min-h-[100dvh] lg:min-h-0 lg:h-full flex flex-col justify-between max-w-7xl mx-auto px-6 sm:px-10 py-8 sm:py-12">
        {/* TOP HEADER STRIP: Chapter Index + Mobile Nav + Fullscreen Expand */}
        <div className="flex items-center justify-between gap-4">
          <div
            className="pointer-events-auto flex items-center gap-3 text-xs tracking-[0.22em] uppercase"
            onPointerEnter={() => setHoverSide(null)}
          >
            <span className="font-serif text-base sm:text-lg text-[#EFE6D5] tabular-nums">
              {activeChapter.code}
              <span className="text-[#EFE6D5]/45 mx-1.5">/</span>
              <span className="text-[#EFE6D5]/60">0{totalChapters}</span>
            </span>
            <span className="text-[#EFE6D5]/30" aria-hidden="true">
              ·
            </span>
            <span className="text-[#C48B3B] font-semibold hidden sm:inline">
              Oshakati, Namibia
            </span>
          </div>

          <div
            data-foreground-control="true"
            className="pointer-events-auto flex items-center gap-2.5"
            onMouseEnter={() => setHoverSide(null)}
          >
            {/* Touch-friendly prev/next controls always accessible on mobile/tablet & keyboard */}
            <div className="flex items-center gap-2 md:hidden">
              <button
                type="button"
                onClick={goPrev}
                aria-label={`Previous chapter (${prevChapter.heading})`}
                className="w-11 h-11 rounded-full bg-[#241C1B]/85 border border-[#EFE6D5]/28 text-[#EFE6D5] flex items-center justify-center hover:bg-[#B85335] hover:border-[#B85335] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label={`Next chapter (${nextChapter.heading})`}
                className="w-11 h-11 rounded-full bg-[#241C1B]/85 border border-[#EFE6D5]/28 text-[#EFE6D5] flex items-center justify-center hover:bg-[#B85335] hover:border-[#B85335] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onOpenLightbox(activeIndex)}
              aria-label={`Inspect ${activeChapter.heading} photograph fullscreen`}
              className="min-h-[42px] px-4 py-2 rounded-full bg-[#241C1B]/80 border border-[#EFE6D5]/25 text-[#EFE6D5] text-[11px] font-semibold tracking-[0.18em] uppercase hover:bg-[#B85335] hover:border-[#B85335] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Inspect Photo</span>
            </button>
          </div>
        </div>

        {/* BOTTOM COORDINATED EDITORIAL CHAPTER CONTENT + SWITCHER */}
        <div className="space-y-6 sm:space-y-8 pt-8 sm:pt-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeChapter.id}
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -12 }}
              transition={{
                duration: shouldReduceMotion ? 0.05 : 0.65,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end"
            >
              {/* Left 7 Cols: Massive Editorial Heading, Subtitle & Introduction */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-3">
                  <OndelelaBorder variant="accent" />
                  <span className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#C48B3B]">
                    {activeChapter.kicker}
                  </span>
                </div>

                <h2 className="font-serif font-medium uppercase text-[clamp(3.25rem,8.8vw,7.75rem)] leading-[0.88] tracking-[-0.02em] text-[#EFE6D5]">
                  {activeChapter.heading}
                </h2>

                <h3 className="font-serif text-2xl sm:text-3xl font-normal text-[#EFE6D5]/95 pt-1 text-balance">
                  {activeChapter.title}
                </h3>

                <p className="text-sm sm:text-base text-[#EFE6D5]/82 font-light leading-relaxed max-w-[56ch]">
                  {activeChapter.description}
                </p>

                <div
                  data-foreground-control="true"
                  className="pointer-events-auto pt-2 flex flex-wrap items-center gap-4 sm:gap-5"
                  onMouseEnter={() => setHoverSide(null)}
                >
                  <button
                    type="button"
                    onClick={() =>
                      activeChapter.id === 'eat'
                        ? onOpenRestaurantMenu()
                        : onBookService(activeChapter.bookingService)
                    }
                    className="min-h-[44px] bg-[#B85335] text-[#EFE6D5] px-7 py-3 rounded-full text-xs font-semibold tracking-[0.2em] uppercase hover:bg-[#9E3B4B] transition-colors inline-flex items-center gap-2.5 shadow-lg cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C48B3B]"
                  >
                    <span>{activeChapter.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  {activeChapter.id === 'sleep' && onOpenRoomsPage && (
                    <button
                      type="button"
                      onClick={onOpenRoomsPage}
                      className="min-h-[44px] bg-[#241C1B]/72 border border-[#EFE6D5]/32 text-[#EFE6D5] px-6 py-3 rounded-full text-xs font-semibold tracking-[0.2em] uppercase hover:bg-[#EFE6D5] hover:text-[#241C1B] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C48B3B]"
                    >
                      <span>Explore Rooms</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}

                  {activeChapter.notice && (
                    <p className="text-[11px] text-[#EFE6D5]/65 leading-relaxed max-w-xs">
                      {activeChapter.notice}
                    </p>
                  )}
                </div>
              </div>

              {/* Right 5 Cols: Glassmorphism Card for Verified Details Only */}
              <div className="lg:col-span-5 dark-apple-glass rounded-2xl p-5 sm:p-6 space-y-3">
                <OndelelaBorder variant="subtle" opacity={0.75} />
                <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#C48B3B] block pt-0.5">
                  Verified Details
                </span>
                <div className="divide-y divide-[#EFE6D5]/14">
                  {activeChapter.highlights.map((item) => (
                    <div
                      key={item.label}
                      className="py-2.5 flex items-baseline justify-between gap-4"
                    >
                      <span className="font-serif text-sm sm:text-base text-[#EFE6D5] flex items-center gap-2.5 shrink-0">
                        <span
                          className="w-1.5 h-1.5 rotate-45 inline-block"
                          style={{ backgroundColor: activeChapter.accentColor }}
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

          {/* CHAPTER NAVIGATION BAR WITH PRESERVED TERRACOTTA PROGRESS FILL */}
          <nav
            data-foreground-control="true"
            aria-label="Hospitality Experience Chapters"
            onMouseEnter={() => setHoverSide(null)}
            className="pointer-events-auto grid grid-cols-4 gap-3 sm:gap-6 pt-3 border-t border-[#EFE6D5]/15"
          >
            {chapters.map((chapter, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => onSelectIndex(idx)}
                  aria-current={isActive ? 'true' : undefined}
                  className="text-left pt-2 pb-1 group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C48B3B]"
                >
                  {/* Progress indicator hairline */}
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
                      className={`font-serif text-sm sm:text-base tracking-[0.14em] uppercase transition-colors ${
                        isActive
                          ? 'text-[#EFE6D5]'
                          : 'text-[#EFE6D5]/50 group-hover:text-[#EFE6D5]/85'
                      }`}
                    >
                      {chapter.heading}
                    </span>
                    <span
                      className={`hidden sm:inline text-[10px] tracking-[0.18em] tabular-nums transition-colors ${
                        isActive ? 'text-[#C48B3B]' : 'text-[#EFE6D5]/35'
                      }`}
                    >
                      {chapter.code}
                    </span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Ondelela textile border */}
      <div className="absolute bottom-0 left-0 right-0 z-30 pointer-events-none">
        <OndelelaBorder variant="subtle" opacity={0.85} />
      </div>
    </section>
  );
}
