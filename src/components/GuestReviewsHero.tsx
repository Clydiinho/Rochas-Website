/**
 * Rochas Hotel Guest Reviews Editorial Hero
 * Proportional 1440x1080 frame (--u = min(100vw/1440, 100vh/1080)) on desktop,
 * responsive swipeable card carousel on phones (<= 820px),
 * Makalani basketry geometry, Web Animations API choreography, and full reduced-motion support.
 */

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { GuestReview, ROCHAS_GUEST_REVIEWS } from '../data/guestReviews';

interface GuestReviewsHeroProps {
  reviews?: GuestReview[];
}

interface CardSlotSpec {
  left: number;
  top: number;
  width: number;
  height: number;
  rotate: number;
  zIndex: number;
  floatDelay: number;
  floatAmplitude: number;
  shouldFloat: boolean;
}

const DESKTOP_CARD_SLOTS: CardSlotSpec[] = [
  {
    left: 68,
    top: 652,
    width: 274,
    height: 238,
    rotate: -2.8,
    zIndex: 11,
    floatDelay: 0,
    floatAmplitude: 5,
    shouldFloat: true,
  },
  {
    left: 318,
    top: 612,
    width: 278,
    height: 242,
    rotate: 2.1,
    zIndex: 12,
    floatDelay: 0,
    floatAmplitude: 0,
    shouldFloat: false,
  },
  {
    left: 580,
    top: 664,
    width: 284,
    height: 246,
    rotate: -1.1,
    zIndex: 14,
    floatDelay: 600,
    floatAmplitude: 6,
    shouldFloat: true,
  },
  {
    left: 848,
    top: 616,
    width: 276,
    height: 240,
    rotate: 2.6,
    zIndex: 12,
    floatDelay: 0,
    floatAmplitude: 0,
    shouldFloat: false,
  },
  {
    left: 1102,
    top: 656,
    width: 272,
    height: 238,
    rotate: -2.4,
    zIndex: 13,
    floatDelay: 1200,
    floatAmplitude: 4.5,
    shouldFloat: true,
  },
];

const ACCENT_COLOR_MAP: Record<NonNullable<GuestReview['accent']>, string> = {
  terracotta: '#9D382B',
  rose: '#D66A70',
  sand: '#D5B47A',
  oshana: '#68765A',
};

export function GuestReviewsHero({ reviews = ROCHAS_GUEST_REVIEWS }: GuestReviewsHeroProps) {
  const uid = useId().replace(/:/g, '');
  const sectionRef = useRef<HTMLElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const badgeRef = useRef<HTMLDivElement | null>(null);
  const headlineRef = useRef<HTMLHeadingElement | null>(null);
  const subcopyRef = useRef<HTMLParagraphElement | null>(null);
  const summaryRef = useRef<HTMLDivElement | null>(null);
  const noteRef = useRef<HTMLSpanElement | null>(null);
  const dividerLeftRef = useRef<SVGLineElement | null>(null);
  const dividerRightRef = useRef<SVGLineElement | null>(null);
  const flourishRef = useRef<SVGPathElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const floatRefs = useRef<(HTMLDivElement | null)[]>([]);
  const carouselTrackRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{ isDown: boolean; startX: number; scrollLeft: number }>({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
  });
  const hasAnimatedRef = useRef(false);

  const [desktopPage, setDesktopPage] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const hasOverflowCarousel = reviews.length > 5;
  const totalDesktopPages = Math.max(1, Math.ceil(reviews.length / 5));
  const visibleDesktopReviews = hasOverflowCarousel
    ? reviews.slice(desktopPage * 5, desktopPage * 5 + 5)
    : reviews.slice(0, 5);

  // Respect OS/user prefers-reduced-motion setting strictly
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Coordinated Web Animations API entrance + subtle idle float on selected cards
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const floatAnimations: Animation[] = [];

    const startFloating = () => {
      if (prefersReducedMotion) return;
      floatRefs.current.forEach((el, idx) => {
        const spec = DESKTOP_CARD_SLOTS[idx];
        if (!el || !spec?.shouldFloat) return;
        const anim = el.animate(
          [
            { transform: 'translate3d(0, 0, 0)' },
            { transform: `translate3d(0, calc(-${spec.floatAmplitude} * var(--u)), 0)` },
          ],
          {
            duration: 4800 + idx * 350,
            delay: spec.floatDelay,
            iterations: Infinity,
            direction: 'alternate',
            easing: 'ease-in-out',
          }
        );
        floatAnimations.push(anim);
      });
    };

    const runEntrance = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;

      if (prefersReducedMotion) {
        return;
      }

      const easeOut = 'cubic-bezier(0.16, 1, 0.3, 1)';

      wordmarkRef.current?.animate(
        [{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 680, easing: easeOut, fill: 'both' }
      );

      badgeRef.current?.animate(
        [
          { opacity: 0, transform: 'scale(0.9)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        { duration: 620, delay: 90, easing: easeOut, fill: 'both' }
      );

      headlineRef.current?.animate(
        [
          { opacity: 0, filter: 'blur(9px)', transform: 'translateY(18px)' },
          { opacity: 1, filter: 'blur(0px)', transform: 'translateY(0)' },
        ],
        { duration: 860, delay: 140, easing: easeOut, fill: 'both' }
      );

      subcopyRef.current?.animate(
        [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 700, delay: 280, easing: easeOut, fill: 'both' }
      );

      summaryRef.current?.animate(
        [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 680, delay: 360, easing: easeOut, fill: 'both' }
      );

      noteRef.current?.animate(
        [{ opacity: 0, transform: 'rotate(-6deg) translateY(6px)' }, { opacity: 1, transform: 'rotate(-4deg) translateY(0)' }],
        { duration: 720, delay: 520, easing: easeOut, fill: 'both' }
      );

      // Draw SVG geometric divider lines and flourish in via strokeDashoffset
      [dividerLeftRef.current, dividerRightRef.current].forEach((lineEl, i) => {
        if (!lineEl) return;
        lineEl.animate(
          [{ strokeDashoffset: 120, opacity: 0 }, { strokeDashoffset: 0, opacity: 1 }],
          { duration: 820, delay: 340 + i * 70, easing: easeOut, fill: 'both' }
        );
      });

      if (flourishRef.current) {
        flourishRef.current.animate(
          [{ strokeDashoffset: 140, opacity: 0 }, { strokeDashoffset: 0, opacity: 0.78 }],
          { duration: 920, delay: 460, easing: easeOut, fill: 'both' }
        );
      }

      // Sequential entrance for desktop testimonial cards
      cardRefs.current.forEach((cardEl, idx) => {
        if (!cardEl) return;
        const spec = DESKTOP_CARD_SLOTS[idx];
        const baseRot = spec ? spec.rotate : 0;
        const entryRot = baseRot + (idx % 2 === 0 ? -1.8 : 1.8);
        const anim = cardEl.animate(
          [
            { opacity: 0, transform: `translateY(28px) rotate(${entryRot}deg) scale(0.97)` },
            { opacity: 1, transform: `translateY(0px) rotate(${baseRot}deg) scale(1)` },
          ],
          {
            duration: 760,
            delay: 320 + idx * 95,
            easing: easeOut,
            fill: 'both',
          }
        );
        anim.onfinish = () => {
          anim.cancel();
        };
      });

      window.setTimeout(startFloating, 1150);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          runEntrance();
          observer.disconnect();
        }
      },
      { threshold: 0.14 }
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
      floatAnimations.forEach((a) => a.cancel());
    };
  }, [prefersReducedMotion, desktopPage]);

  // Mobile horizontal swipe & pointer drag helpers
  const scrollMobileTrack = useCallback(
    (direction: -1 | 1) => {
      const track = carouselTrackRef.current;
      if (!track) return;
      const stepWidth = Math.max(260, track.clientWidth * 0.78);
      track.scrollBy({
        left: direction * stepWidth,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    },
    [prefersReducedMotion]
  );

  const handleTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const track = carouselTrackRef.current;
    if (!track || e.pointerType === 'touch') return;
    dragStateRef.current = {
      isDown: true,
      startX: e.clientX,
      scrollLeft: track.scrollLeft,
    };
    track.setPointerCapture(e.pointerId);
  };

  const handleTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const track = carouselTrackRef.current;
    const state = dragStateRef.current;
    if (!track || !state.isDown) return;
    const dx = e.clientX - state.startX;
    track.scrollLeft = state.scrollLeft - dx;
  };

  const handleTrackPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const track = carouselTrackRef.current;
    if (!dragStateRef.current.isDown) return;
    dragStateRef.current.isDown = false;
    if (track && track.hasPointerCapture(e.pointerId)) {
      track.releasePointerCapture(e.pointerId);
    }
  };

  const renderCardInner = (review: GuestReview, isDesktopFrame: boolean) => {
    const accentHex = ACCENT_COLOR_MAP[review.accent ?? 'terracotta'];
    const bgHex = review.surface === 'cream' ? '#FBF5EA' : '#FFFDF9';

    return (
      <div
        className={`gr-card-surface ${isDesktopFrame ? 'gr-card-surface--desktop' : 'gr-card-surface--mobile'}`}
        style={{ backgroundColor: bgHex }}
      >
        {/* Top Ondelela / Makalani hairline detail */}
        <div className="gr-card-toprow">
          {review.verifiedFiveStar ? (
            <div className="gr-card-stars" aria-label="Five star verified rating">
              {[0, 1, 2, 3, 4].map((starIdx) => (
                <Star
                  key={starIdx}
                  className="gr-card-star"
                  fill="#D5B47A"
                  stroke="#D5B47A"
                  aria-hidden="true"
                />
              ))}
            </div>
          ) : (
            <span className="gr-card-quote-mark" style={{ color: accentHex }} aria-hidden="true">
              <Quote className="gr-card-quote-icon" strokeWidth={1.6} />
            </span>
          )}

          {/* Small Aawambo basketry diamond geometric motif */}
          <svg
            className="gr-card-motif"
            viewBox="0 0 28 28"
            aria-hidden="true"
          >
            <polygon
              points="14,2 26,14 14,26 2,14"
              fill="none"
              stroke={accentHex}
              strokeWidth="1.4"
              strokeOpacity="0.7"
            />
            <polygon
              points="14,8 20,14 14,20 8,14"
              fill={accentHex}
              fillOpacity="0.2"
              stroke={accentHex}
              strokeWidth="1"
            />
            <circle cx="14" cy="14" r="1.7" fill={accentHex} />
          </svg>
        </div>

        {/* Testimonial Quote */}
        <blockquote className="gr-card-quote">{review.quote}</blockquote>

        {/* Guest Name & Optional Verified Source */}
        <footer className="gr-card-footer">
          <div className="gr-card-divider" style={{ backgroundColor: accentHex }} aria-hidden="true" />
          <div className="gr-card-meta">
            <span className="gr-card-guest">{review.guestName}</span>
            {review.verifiedSource ? (
              <span className="gr-card-source">{review.verifiedSource}</span>
            ) : review.topic ? (
              <span className="gr-card-source">{review.topic}</span>
            ) : null}
          </div>
        </footer>
      </div>
    );
  };

  const patternId = `makalani-reviews-${uid}`;

  return (
    <section
      id="reviews"
      ref={sectionRef}
      aria-labelledby={`reviews-heading-${uid}`}
      className="gr-section"
    >
      <style>{`
        .gr-section {
          --gr-bg: #F4EBDD;
          --gr-ink: #29251F;
          --gr-muted: #6D665E;
          --gr-terracotta: #9D382B;
          --gr-rose: #D66A70;
          --gr-sand: #D5B47A;
          --gr-green: #68765A;
          --u: min(100vw / 1440, 100vh / 1080);
          position: relative;
          width: 100%;
          min-height: 100vh;
          background-color: var(--gr-bg);
          color: var(--gr-ink);
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
          overflow: hidden;
          display: grid;
          place-items: center;
          border-bottom: 1px solid rgba(41, 37, 31, 0.12);
        }

        .gr-bg-pattern {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          opacity: 0.06;
        }

        .gr-bg-wash {
          position: absolute;
          inset: 0;
          pointer-events: none;
          background:
            radial-gradient(62% 50% at 50% 24%, rgba(213, 180, 122, 0.14) 0%, transparent 72%),
            radial-gradient(40% 34% at 15% 78%, rgba(214, 106, 112, 0.08) 0%, transparent 70%),
            radial-gradient(38% 34% at 86% 74%, rgba(157, 56, 43, 0.07) 0%, transparent 70%);
        }

        /* 1440 x 1080 proportional desktop frame */
        .gr-frame {
          position: relative;
          width: calc(1440 * var(--u));
          height: calc(1080 * var(--u));
          flex-shrink: 0;
          z-index: 2;
        }

        .gr-wordmark {
          position: absolute;
          left: calc(72 * var(--u));
          top: calc(54 * var(--u));
          display: inline-flex;
          align-items: center;
          gap: calc(10 * var(--u));
          user-select: none;
        }

        .gr-wordmark-diamond {
          width: calc(10 * var(--u));
          height: calc(10 * var(--u));
          background-color: var(--gr-terracotta);
          transform: rotate(45deg);
          display: inline-block;
        }

        .gr-wordmark-text {
          font-family: 'Playfair Display', Georgia, serif;
          font-size: calc(17 * var(--u));
          font-weight: 600;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--gr-ink);
        }

        .gr-badge {
          position: absolute;
          left: calc(575 * var(--u));
          top: calc(120 * var(--u));
          width: calc(290 * var(--u));
          height: calc(38 * var(--u));
          border-radius: 999px;
          background-color: rgba(213, 180, 122, 0.28);
          border: 1px solid rgba(157, 56, 43, 0.28);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: calc(8 * var(--u));
        }

        .gr-badge-dot {
          width: calc(5 * var(--u));
          height: calc(5 * var(--u));
          border-radius: 50%;
          background-color: var(--gr-terracotta);
        }

        .gr-badge-text {
          font-size: calc(13.5 * var(--u));
          font-weight: 500;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: var(--gr-ink);
          line-height: 1;
        }

        .gr-headline {
          position: absolute;
          left: calc(120 * var(--u));
          right: calc(120 * var(--u));
          top: calc(185 * var(--u));
          margin: 0;
          text-align: center;
          font-family: 'Playfair Display', Georgia, serif;
          font-weight: 700;
          font-size: calc(104 * var(--u));
          line-height: calc(108 * var(--u));
          letter-spacing: -0.02em;
          color: var(--gr-ink);
        }

        .gr-subcopy {
          position: absolute;
          left: 50%;
          top: calc(414 * var(--u));
          transform: translateX(-50%);
          width: calc(650 * var(--u));
          max-width: calc(1100 * var(--u));
          margin: 0;
          text-align: center;
          font-size: calc(18 * var(--u));
          line-height: calc(29 * var(--u));
          font-weight: 400;
          color: var(--gr-muted);
        }

        .gr-summary {
          position: absolute;
          left: calc(510 * var(--u));
          top: calc(505 * var(--u));
          width: calc(420 * var(--u));
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: calc(6 * var(--u));
          text-align: center;
        }

        .gr-summary-top {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: calc(14 * var(--u));
        }

        .gr-divider-svg {
          width: calc(74 * var(--u));
          height: calc(10 * var(--u));
          overflow: visible;
        }

        .gr-summary-stars {
          display: inline-flex;
          align-items: center;
          gap: calc(5 * var(--u));
        }

        .gr-summary-star {
          width: calc(16 * var(--u));
          height: calc(16 * var(--u));
        }

        .gr-summary-label {
          font-size: calc(13 * var(--u));
          font-weight: 500;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: var(--gr-ink);
          margin-top: calc(2 * var(--u));
        }

        .gr-summary-caption {
          font-size: calc(14 * var(--u));
          font-weight: 400;
          color: var(--gr-muted);
          margin: 0;
        }

        .gr-caveat-note {
          position: absolute;
          left: calc(956 * var(--u));
          top: calc(518 * var(--u));
          font-family: 'Caveat', cursive;
          font-weight: 600;
          font-size: calc(24 * var(--u));
          color: var(--gr-terracotta);
          transform: rotate(-4deg);
          user-select: none;
          pointer-events: none;
          white-space: nowrap;
        }

        .gr-flourish-svg {
          position: absolute;
          left: calc(922 * var(--u));
          top: calc(544 * var(--u));
          width: calc(72 * var(--u));
          height: calc(36 * var(--u));
          pointer-events: none;
        }

        .gr-rose-accent {
          position: absolute;
          left: calc(108 * var(--u));
          top: calc(545 * var(--u));
          display: flex;
          align-items: center;
          gap: calc(6 * var(--u));
          opacity: 0.65;
          pointer-events: none;
        }

        /* Editorial Testimonial Cards (Desktop Collage) */
        .gr-cards-stage {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }

        .gr-card-wrap {
          position: absolute;
          pointer-events: auto;
          cursor: default;
          transition: transform 0.36s cubic-bezier(0.16, 1, 0.3, 1), filter 0.36s ease;
          transform-origin: center center;
        }

        .gr-card-wrap:hover {
          z-index: 40 !important;
          transform: translateY(calc(-8 * var(--u))) rotate(0deg) scale(1.018) !important;
        }

        .gr-card-float {
          width: 100%;
          height: 100%;
        }

        .gr-card-surface {
          width: 100%;
          height: 100%;
          border: 1px solid rgba(41, 37, 31, 0.11);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          box-shadow:
            0 12px 30px -14px rgba(41, 37, 31, 0.14),
            0 2px 6px rgba(41, 37, 31, 0.05);
          transition: box-shadow 0.36s ease, border-color 0.36s ease;
        }

        .gr-card-wrap:hover .gr-card-surface {
          border-color: rgba(157, 56, 43, 0.28);
          box-shadow:
            0 24px 46px -14px rgba(41, 37, 31, 0.22),
            0 6px 14px rgba(41, 37, 31, 0.08);
        }

        .gr-card-surface--desktop {
          border-radius: calc(14 * var(--u));
          padding: calc(22 * var(--u)) calc(24 * var(--u)) calc(20 * var(--u));
        }

        .gr-card-toprow {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }

        .gr-card-stars {
          display: inline-flex;
          align-items: center;
          gap: calc(3 * var(--u));
        }

        .gr-card-star {
          width: calc(14 * var(--u));
          height: calc(14 * var(--u));
        }

        .gr-card-quote-mark {
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .gr-card-quote-icon {
          width: calc(20 * var(--u));
          height: calc(20 * var(--u));
        }

        .gr-card-motif {
          width: calc(24 * var(--u));
          height: calc(24 * var(--u));
          flex-shrink: 0;
        }

        .gr-card-quote {
          margin: 0;
          font-size: calc(17 * var(--u));
          line-height: calc(27 * var(--u));
          font-weight: 400;
          color: var(--gr-ink);
        }

        .gr-card-footer {
          display: flex;
          flex-direction: column;
          gap: calc(8 * var(--u));
        }

        .gr-card-divider {
          width: calc(28 * var(--u));
          height: calc(2 * var(--u));
          opacity: 0.7;
        }

        .gr-card-meta {
          display: flex;
          flex-direction: column;
          gap: calc(2 * var(--u));
        }

        .gr-card-guest {
          font-size: calc(17 * var(--u));
          font-weight: 600;
          color: var(--gr-ink);
          line-height: 1.25;
        }

        .gr-card-source {
          font-size: calc(12.5 * var(--u));
          font-weight: 500;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--gr-muted);
          line-height: 1.2;
        }

        /* Optional desktop pager controls (rendered ONLY when > 5 verified reviews exist) */
        .gr-desktop-pager {
          position: absolute;
          right: calc(72 * var(--u));
          top: calc(548 * var(--u));
          display: flex;
          align-items: center;
          gap: calc(10 * var(--u));
          z-index: 30;
        }

        .gr-pager-btn {
          width: calc(40 * var(--u));
          height: calc(40 * var(--u));
          border-radius: 999px;
          border: 1px solid rgba(41, 37, 31, 0.22);
          background-color: rgba(255, 253, 249, 0.85);
          color: var(--gr-ink);
          display: grid;
          place-items: center;
          cursor: pointer;
          transition: background-color 0.2s, color 0.2s, border-color 0.2s;
        }

        .gr-pager-btn:hover {
          background-color: var(--gr-terracotta);
          border-color: var(--gr-terracotta);
          color: #F4EBDD;
        }

        /* Mobile / Narrow Viewport (<= 820px) stacked + swipeable layout */
        .gr-mobile {
          display: none;
        }

        @media (max-width: 820px) {
          .gr-section {
            min-height: auto;
            display: block;
            padding: 48px 0 56px;
          }

          .gr-bg-pattern {
            opacity: 0.035;
          }

          .gr-frame {
            display: none;
          }

          .gr-mobile {
            position: relative;
            z-index: 2;
            display: flex;
            flex-direction: column;
            align-items: center;
            width: 100%;
            overflow-x: hidden;
          }

          .gr-mob-header {
            width: 100%;
            max-width: 640px;
            padding: 0 24px;
            display: flex;
            flex-direction: column;
            align-items: center;
            text-align: center;
          }

          .gr-mob-wordmark {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 24px;
          }

          .gr-mob-diamond {
            width: 8px;
            height: 8px;
            background-color: var(--gr-terracotta);
            transform: rotate(45deg);
            display: inline-block;
          }

          .gr-mob-brand {
            font-family: 'Playfair Display', Georgia, serif;
            font-size: 13px;
            font-weight: 600;
            letter-spacing: 0.16em;
            text-transform: uppercase;
            color: var(--gr-ink);
          }

          .gr-mob-badge {
            padding: 8px 18px;
            border-radius: 999px;
            background-color: rgba(213, 180, 122, 0.28);
            border: 1px solid rgba(157, 56, 43, 0.28);
            display: inline-flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 20px;
          }

          .gr-mob-badge-text {
            font-size: 12px;
            font-weight: 500;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: var(--gr-ink);
          }

          .gr-mob-headline {
            margin: 0 0 18px;
            font-family: 'Playfair Display', Georgia, serif;
            font-weight: 700;
            font-size: clamp(38px, 9vw, 64px);
            line-height: 1.06;
            letter-spacing: -0.02em;
            color: var(--gr-ink);
          }

          .gr-mob-subcopy {
            margin: 0 0 24px;
            font-size: 16px;
            line-height: 1.6;
            color: var(--gr-muted);
            max-width: 44ch;
          }

          .gr-mob-summary {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 5px;
            margin-bottom: 28px;
          }

          .gr-mob-stars {
            display: inline-flex;
            gap: 4px;
          }

          .gr-mob-summary-label {
            font-size: 12px;
            font-weight: 500;
            letter-spacing: 0.18em;
            text-transform: uppercase;
            color: var(--gr-ink);
          }

          .gr-mob-summary-caption {
            font-size: 13px;
            color: var(--gr-muted);
          }

          .gr-mob-carousel {
            width: 100%;
            display: flex;
            gap: 16px;
            overflow-x: auto;
            scroll-snap-type: x mandatory;
            padding: 8px 24px 20px;
            scrollbar-width: none;
            -webkit-overflow-scrolling: touch;
            cursor: grab;
          }

          .gr-mob-carousel::-webkit-scrollbar {
            display: none;
          }

          .gr-mob-carousel:active {
            cursor: grabbing;
          }

          .gr-mob-slide {
            flex: 0 0 82vw;
            max-width: 310px;
            height: 238px;
            scroll-snap-align: center;
          }

          .gr-card-surface--mobile {
            border-radius: 14px;
            padding: 20px 22px;
          }

          .gr-card-surface--mobile .gr-card-star {
            width: 14px;
            height: 14px;
          }

          .gr-card-surface--mobile .gr-card-quote-icon {
            width: 18px;
            height: 18px;
          }

          .gr-card-surface--mobile .gr-card-motif {
            width: 22px;
            height: 22px;
          }

          .gr-card-surface--mobile .gr-card-quote {
            font-size: 16px;
            line-height: 1.55;
          }

          .gr-card-surface--mobile .gr-card-footer {
            gap: 8px;
          }

          .gr-card-surface--mobile .gr-card-divider {
            width: 26px;
            height: 2px;
          }

          .gr-card-surface--mobile .gr-card-meta {
            gap: 2px;
          }

          .gr-card-surface--mobile .gr-card-guest {
            font-size: 16px;
          }

          .gr-card-surface--mobile .gr-card-source {
            font-size: 12px;
          }

          .gr-mob-controls {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 14px;
            margin-top: 4px;
          }

          .gr-mob-arrow {
            width: 42px;
            height: 42px;
            border-radius: 999px;
            border: 1px solid rgba(41, 37, 31, 0.22);
            background-color: #FFFDF9;
            color: var(--gr-ink);
            display: grid;
            place-items: center;
            cursor: pointer;
          }

          .gr-mob-arrow:active {
            background-color: var(--gr-terracotta);
            border-color: var(--gr-terracotta);
            color: #F4EBDD;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .gr-card-wrap {
            transition: none;
          }
        }
      `}</style>

      {/* Subtle repeating Makalani basket-weave pattern (approx 6% opacity) */}
      <svg className="gr-bg-pattern" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <pattern id={patternId} width="64" height="64" patternUnits="userSpaceOnUse">
            <path
              d="M 32 4 L 60 32 L 32 60 L 4 32 Z"
              fill="none"
              stroke="#29251F"
              strokeWidth="1"
            />
            <path
              d="M 32 16 L 48 32 L 32 48 L 16 32 Z"
              fill="none"
              stroke="#9D382B"
              strokeWidth="0.9"
            />
            <circle cx="32" cy="32" r="1.6" fill="#9D382B" />
            <path
              d="M 0 12 L 12 0 M 52 0 L 64 12 M 0 52 L 12 64 M 52 64 L 64 52"
              fill="none"
              stroke="#D66A70"
              strokeWidth="0.7"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>

      <div className="gr-bg-wash" aria-hidden="true" />

      {/* DESKTOP 1440x1080 PROPORTIONAL FRAME */}
      <div className="gr-frame">
        {/* Top understated wordmark (No navbar or menu links) */}
        <div ref={wordmarkRef} className="gr-wordmark">
          <span className="gr-wordmark-diamond" aria-hidden="true" />
          <span className="gr-wordmark-text">Rochas Hotel</span>
        </div>

        {/* Intro pill badge */}
        <div ref={badgeRef} className="gr-badge">
          <span className="gr-badge-dot" aria-hidden="true" />
          <span className="gr-badge-text">The Rochas Experience</span>
        </div>

        {/* Editorial Headline */}
        <h2 id={`reviews-heading-${uid}`} ref={headlineRef} className="gr-headline">
          Hospitality is better
          <br />
          when it&apos;s remembered.
        </h2>

        {/* Supporting Statement */}
        <p ref={subcopyRef} className="gr-subcopy">
          Every stay tells a story. Discover what our guests have to say about their experience at
          Rochas Hotel.
        </p>

        {/* Restrained Textile-Rose geometric detail */}
        <div className="gr-rose-accent" aria-hidden="true">
          <span
            style={{
              width: 'calc(28 * var(--u))',
              height: 'calc(1.5 * var(--u))',
              backgroundColor: '#D66A70',
              display: 'inline-block',
            }}
          />
          <span
            style={{
              width: 'calc(6 * var(--u))',
              height: 'calc(6 * var(--u))',
              backgroundColor: '#D66A70',
              transform: 'rotate(45deg)',
              display: 'inline-block',
            }}
          />
        </div>

        {/* Guest Satisfaction Summary */}
        <div ref={summaryRef} className="gr-summary">
          <div className="gr-summary-top">
            <svg className="gr-divider-svg" viewBox="0 0 74 10" aria-hidden="true">
              <line
                ref={dividerLeftRef}
                x1="0"
                y1="5"
                x2="74"
                y2="5"
                stroke="#9D382B"
                strokeWidth="1.2"
                strokeDasharray="120"
                strokeDashoffset="0"
              />
            </svg>

            <div className="gr-summary-stars" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((idx) => (
                <Star
                  key={idx}
                  className="gr-summary-star"
                  fill="#D5B47A"
                  stroke="#D5B47A"
                />
              ))}
            </div>

            <svg className="gr-divider-svg" viewBox="0 0 74 10" aria-hidden="true">
              <line
                ref={dividerRightRef}
                x1="0"
                y1="5"
                x2="74"
                y2="5"
                stroke="#9D382B"
                strokeWidth="1.2"
                strokeDasharray="120"
                strokeDashoffset="0"
              />
            </svg>
          </div>

          <span className="gr-summary-label">GUEST EXPERIENCES</span>
          <p className="gr-summary-caption">Your comfort is our priority.</p>
        </div>

        {/* Restrained Caveat 600 terracotta note + subtle hand-drawn flourish */}
        <span ref={noteRef} className="gr-caveat-note" aria-hidden="true">
          Oshakati warmth
        </span>
        <svg className="gr-flourish-svg" viewBox="0 0 72 36" fill="none" aria-hidden="true">
          <path
            ref={flourishRef}
            d="M 64 6 C 44 10, 24 18, 12 31 M 12 31 L 20 30 M 12 31 L 14 23"
            stroke="#9D382B"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="140"
            strokeDashoffset="0"
          />
        </svg>

        {/* Show subtle Next/Prev controls on desktop ONLY if > 5 verified reviews exist */}
        {hasOverflowCarousel && (
          <div className="gr-desktop-pager" aria-label="Browse more guest reviews">
            <button
              type="button"
              className="gr-pager-btn"
              aria-label="Previous set of reviews"
              onClick={() =>
                setDesktopPage((prev) => (prev - 1 + totalDesktopPages) % totalDesktopPages)
              }
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              className="gr-pager-btn"
              aria-label="Next set of reviews"
              onClick={() => setDesktopPage((prev) => (prev + 1) % totalDesktopPages)}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Five Asymmetrical Overlapping Editorial Testimonial Cards */}
        <div className="gr-cards-stage">
          {visibleDesktopReviews.map((review, idx) => {
            const spec = DESKTOP_CARD_SLOTS[idx];
            if (!spec) return null;
            return (
              <article
                key={review.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className="gr-card-wrap"
                style={{
                  left: `calc(${spec.left} * var(--u))`,
                  top: `calc(${spec.top} * var(--u))`,
                  width: `calc(${spec.width} * var(--u))`,
                  height: `calc(${spec.height} * var(--u))`,
                  zIndex: spec.zIndex,
                  transform: `rotate(${spec.rotate}deg)`,
                }}
              >
                <div
                  ref={(el) => {
                    floatRefs.current[idx] = el;
                  }}
                  className="gr-card-float"
                >
                  {renderCardInner(review, true)}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* MOBILE VIEWPORT (<= 820px) STACKED HEADER + HORIZONTAL SWIPEABLE CAROUSEL */}
      <div className="gr-mobile">
        <div className="gr-mob-header">
          <div className="gr-mob-wordmark">
            <span className="gr-mob-diamond" aria-hidden="true" />
            <span className="gr-mob-brand">Rochas Hotel</span>
          </div>

          <div className="gr-mob-badge">
            <span className="w-1.5 h-1.5 rounded-full bg-[#9D382B]" aria-hidden="true" />
            <span className="gr-mob-badge-text">The Rochas Experience</span>
          </div>

          <h2 className="gr-mob-headline">
            Hospitality is better
            <br />
            when it&apos;s remembered.
          </h2>

          <p className="gr-mob-subcopy">
            Every stay tells a story. Discover what our guests have to say about their experience at
            Rochas Hotel.
          </p>

          <div className="gr-mob-summary">
            <div className="gr-mob-stars" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((idx) => (
                <Star key={idx} className="w-4 h-4" fill="#D5B47A" stroke="#D5B47A" />
              ))}
            </div>
            <span className="gr-mob-summary-label">GUEST EXPERIENCES</span>
            <p className="gr-mob-summary-caption">Your comfort is our priority.</p>
          </div>
        </div>

        <div
          ref={carouselTrackRef}
          className="gr-mob-carousel"
          role="region"
          aria-label="Guest Testimonials"
          onPointerDown={handleTrackPointerDown}
          onPointerMove={handleTrackPointerMove}
          onPointerUp={handleTrackPointerEnd}
          onPointerCancel={handleTrackPointerEnd}
        >
          {reviews.map((review) => (
            <article key={review.id} className="gr-mob-slide">
              {renderCardInner(review, false)}
            </article>
          ))}
        </div>

        <div className="gr-mob-controls">
          <button
            type="button"
            className="gr-mob-arrow"
            aria-label="Previous guest testimonial"
            onClick={() => scrollMobileTrack(-1)}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            className="gr-mob-arrow"
            aria-label="Next guest testimonial"
            onClick={() => scrollMobileTrack(1)}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

export default GuestReviewsHero;
