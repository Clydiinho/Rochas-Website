/**
 * Reusable Full-Screen Cinematic Location Experience Component
 * Lazy-loaded on demand when visitors click "Show on Map".
 *
 * Uses the configured Earth-to-Rochas Hotel MP4 animation (`muted`, `autoPlay`,
 * `playsInline`, responsive `object-cover`), tracks progress, reveals the
 * Rochas Hotel location details + "Get Directions" upon video completion, and
 * falls back gracefully to the 3D Earth scene or static map if needed.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ExternalLink, MapPin, Navigation, Play, RotateCcw, SkipForward, X } from 'lucide-react';
import { HOTEL_CONFIG } from '../../hotel-config';
import { HOTEL_MEDIA } from '../../media-config';
import { MakalaniCornerFrame, MakalaniPattern, OndelelaBorder } from './CulturalPatterns';
import { DescentStage, EarthZoomScene } from './EarthZoomScene';

export interface LocationExperienceProps {
  onClose: () => void;
  hotelName?: string;
  address?: string;
  region?: string;
  coordinates?: {
    lat: number;
    lng: number;
    label: string;
  };
  googleMapsUrl?: string;
  desktopVideoSrc?: string;
  mobileVideoSrc?: string;
  posterImage?: string;
  fallbackImage?: string;
  videoPlaybackRate?: number;
}

const STAGE_LABELS: Record<DescentStage, string> = {
  orbit: 'Outer Space',
  'southern-africa': 'Southern Africa',
  namibia: 'Northern Namibia',
  oshakati: 'Oshakati · Oshana Region',
};

export function LocationExperience({
  onClose,
  hotelName = HOTEL_CONFIG.name,
  address = HOTEL_CONFIG.address,
  region = HOTEL_CONFIG.region,
  coordinates = HOTEL_CONFIG.coordinates,
  googleMapsUrl = HOTEL_CONFIG.googleMapsUrl,
  desktopVideoSrc = HOTEL_MEDIA.locationVideoDesktop,
  mobileVideoSrc = HOTEL_MEDIA.locationVideoMobile,
  posterImage = HOTEL_MEDIA.locationPoster,
  fallbackImage = HOTEL_MEDIA.locationFallbackMap,
  videoPlaybackRate = 2.5,
}: LocationExperienceProps) {
  const shouldReduceMotion = useReducedMotion();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );
  const [videoFailed, setVideoFailed] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [fallbackImgFailed, setFallbackImgFailed] = useState(false);

  // Track responsive viewport for desktop vs mobile MP4 selection
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobileViewport(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const activeVideoSrc = isMobileViewport
    ? mobileVideoSrc || desktopVideoSrc
    : desktopVideoSrc || mobileVideoSrc;

  // Always prefer the real uploaded video when available (even under reduced motion, avoiding jarring UI transitions instead)
  const useVideoMode = Boolean(activeVideoSrc) && !videoFailed;
  const useWebglMode = !useVideoMode && !webglFailed && !shouldReduceMotion;
  const useStaticFallback = !useVideoMode && !useWebglMode;

  const [isExiting, setIsExiting] = useState(false);
  const [arrived, setArrived] = useState<boolean>(useStaticFallback);
  const [stage, setStage] = useState<DescentStage>(useStaticFallback ? 'oshakati' : 'orbit');
  const [skipToEnd, setSkipToEnd] = useState<boolean>(useStaticFallback);
  const [replaySignal, setReplaySignal] = useState(0);

  const [videoProgress, setVideoProgress] = useState(0);
  const [videoReady, setVideoReady] = useState(false);
  const [needsManualPlay, setNeedsManualPlay] = useState(false);

  // Ensure muted autoplay kicks off immediately when overlay mounts in video mode
  useEffect(() => {
    if (!useVideoMode || arrived) return;
    const vid = videoRef.current;
    if (!vid) return;

    vid.muted = true;
    vid.defaultMuted = true;
    vid.playsInline = true;
    vid.playbackRate = videoPlaybackRate;
    const playPromise = vid.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Browser policy blocked autoplay even when muted; show explicit centered Play control
        setNeedsManualPlay(true);
      });
    }
  }, [useVideoMode, activeVideoSrc, arrived, videoPlaybackRate]);

  const handleClose = useCallback(() => {
    if (isExiting) return;
    setIsExiting(true);
    window.setTimeout(() => {
      onClose();
    }, shouldReduceMotion ? 80 : 320);
  }, [isExiting, onClose, shouldReduceMotion]);

  // Body scroll lock, Escape key close, and keyboard focus initialization
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [handleClose]);

  const handleManualPlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = true;
    vid.defaultMuted = true;
    vid.playbackRate = videoPlaybackRate;
    void vid.play().then(() => {
      setNeedsManualPlay(false);
      setVideoReady(true);
    }).catch(() => setVideoFailed(true));
  };

  const handleSkip = () => {
    setSkipToEnd(true);
    setStage('oshakati');
    setVideoProgress(100);
    setNeedsManualPlay(false);
    setArrived(true);

    const vid = videoRef.current;
    if (useVideoMode && vid) {
      if (Number.isFinite(vid.duration) && vid.duration > 0) {
        vid.currentTime = Math.max(0, vid.duration - 0.08);
      }
      vid.pause();
    }
  };

  const handleReplay = () => {
    setArrived(false);
    setSkipToEnd(false);
    setVideoProgress(0);
    setStage('orbit');
    setNeedsManualPlay(false);

    if (useVideoMode && videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.playbackRate = videoPlaybackRate;
      void videoRef.current.play().catch(() => setNeedsManualPlay(true));
    } else {
      setReplaySignal((prev) => prev + 1);
    }
  };

  // Sync regional progression label & thin progress hairline with video playback
  const handleVideoTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (!videoReady && vid.readyState >= 2) {
      setVideoReady(true);
    }
    if (!Number.isFinite(vid.duration) || vid.duration <= 0) return;
    const pct = Math.min(1, Math.max(0, vid.currentTime / vid.duration));
    setVideoProgress(pct * 100);

    if (pct >= 0.85) {
      setStage('oshakati');
    } else if (pct >= 0.55) {
      setStage('namibia');
    } else if (pct >= 0.25) {
      setStage('southern-africa');
    } else {
      setStage('orbit');
    }
  };

  const handleVideoEnded = () => {
    setStage('oshakati');
    setVideoProgress(100);
    setArrived(true);
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${hotelName} Location Experience`}
      initial={{ opacity: 0 }}
      animate={{ opacity: isExiting ? 0 : 1 }}
      transition={{ duration: shouldReduceMotion ? 0.1 : 0.42, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 bg-[#161213] text-[#EFE6D5] overflow-hidden select-none w-full h-[100dvh]"
    >
      {/* LAYER 1A: UPLOADED EARTH-TO-ROCHAS VIDEO MODE (Responsive desktop & mobile) */}
      {useVideoMode && (
        <div className="absolute inset-0 w-full h-full bg-[#161213] flex items-center justify-center">
          <video
            ref={videoRef}
            key={activeVideoSrc}
            src={activeVideoSrc}
            poster={posterImage || undefined}
            autoPlay
            muted
            playsInline
            preload="auto"
            onLoadedMetadata={() => {
              if (videoRef.current) videoRef.current.playbackRate = videoPlaybackRate;
              setVideoReady(true);
            }}
            onLoadedData={() => setVideoReady(true)}
            onCanPlay={() => setVideoReady(true)}
            onPlaying={() => {
              if (videoRef.current) videoRef.current.playbackRate = videoPlaybackRate;
              setVideoReady(true);
              setNeedsManualPlay(false);
            }}
            onTimeUpdate={handleVideoTimeUpdate}
            onEnded={handleVideoEnded}
            onError={() => setVideoFailed(true)}
            className="w-full h-full object-cover object-center"
          />

          {/* Non-blocking buffering label shown only before first video frame decodes */}
          {!videoReady && !needsManualPlay && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#161213]/70">
              <div className="text-center space-y-2 px-6">
                <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#C48B3B]">
                  {hotelName}
                </p>
                <p className="font-serif text-xl sm:text-2xl text-[#EFE6D5]/90">
                  Loading Location Journey
                </p>
              </div>
            </div>
          )}

          {/* Measured gradient scrim for HUD legibility across dark/bright terrain */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#241C1B]/72 via-transparent to-[#241C1B]/52"
            aria-hidden="true"
          />

          {/* Manual play trigger only shown if strict browser policy blocks muted autoplay */}
          {needsManualPlay && !arrived && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#161213]/65 px-6">
              <button
                type="button"
                onClick={handleManualPlay}
                className="min-h-[48px] bg-[#B85335] text-[#EFE6D5] px-7 py-3.5 rounded-full text-xs font-semibold tracking-[0.2em] uppercase hover:bg-[#9E3B4B] transition-colors inline-flex items-center gap-3 shadow-2xl cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C48B3B]"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Play Location Journey</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* LAYER 1B: 3D EARTH FALLBACK (Active only if video fails or URL is empty) */}
      {useWebglMode && (
        <div className="absolute inset-0 w-full h-full bg-[#161213]">
          <EarthZoomScene
            targetLat={coordinates.lat}
            targetLng={coordinates.lng}
            skipToEnd={skipToEnd}
            replaySignal={replaySignal}
            onStageChange={setStage}
            onArrived={() => setArrived(true)}
            onWebGLFailure={() => {
              setWebglFailed(true);
              setStage('oshakati');
              setArrived(true);
            }}
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#241C1B]/80 via-transparent to-[#241C1B]/55"
            aria-hidden="true"
          />
        </div>
      )}

      {/* LAYER 1C: STATIC CARTOGRAPHIC FALLBACK (Reduced-Motion / Video+WebGL Fallback) */}
      {useStaticFallback && (
        <div className="absolute inset-0 w-full h-full bg-[#241C1B] flex items-center justify-center overflow-hidden">
          {fallbackImage && !fallbackImgFailed && (
            <img
              src={fallbackImage}
              alt={`${hotelName} location backdrop in Oshakati, Namibia`}
              onError={() => setFallbackImgFailed(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-22 mix-blend-luminosity"
              referrerPolicy="no-referrer"
            />
          )}
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#241C1B]/80 via-[#241C1B]/72 to-[#161213]/95"
            aria-hidden="true"
          />
          <MakalaniPattern
            color="#EFE6D5"
            secondaryColor="#B85335"
            opacity={0.055}
            scale={1.3}
          />

          <svg
            viewBox="0 0 1200 700"
            className="relative z-0 w-full h-full max-w-6xl opacity-75 pointer-events-none"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <g stroke="#EFE6D5" strokeOpacity="0.08" strokeWidth="1">
              <line x1="0" y1="180" x2="1200" y2="180" />
              <line x1="0" y1="320" x2="1200" y2="320" />
              <line x1="0" y1="460" x2="1200" y2="460" />
              <line x1="300" y1="0" x2="300" y2="700" />
              <line x1="600" y1="0" x2="600" y2="700" />
              <line x1="900" y1="0" x2="900" y2="700" />
            </g>
            <circle cx="600" cy="300" r="110" fill="none" stroke="#C48B3B" strokeOpacity="0.22" strokeDasharray="4 6" />
            <circle cx="600" cy="300" r="195" fill="none" stroke="#B85335" strokeOpacity="0.16" />
            <circle cx="600" cy="300" r="290" fill="none" stroke="#EFE6D5" strokeOpacity="0.09" />
            <path
              d="M 240 245 Q 440 278 600 300 T 940 435"
              fill="none"
              stroke="#EFE6D5"
              strokeOpacity="0.28"
              strokeWidth="2"
            />
          </svg>
        </div>
      )}

      {/* Subtle Cultural Architectural Corner Framing */}
      <MakalaniCornerFrame
        color="#EFE6D5"
        accentColor="#B85335"
        className="inset-3 sm:inset-6 opacity-75 z-10"
      />

      {/* LAYER 2: MINIMAL TOP HUD CONTROLS (Visible during playback & arrival) */}
      <div className="absolute top-0 left-0 right-0 z-20 p-4 sm:p-8 flex items-center justify-between gap-3">
        {/* Clean Unboxed Flight Telemetry Metadata */}
        <div className="bg-[#241C1B]/90 border border-[#EFE6D5]/16 px-3.5 sm:px-4 py-2.5 flex items-center gap-2 text-[11px] sm:text-xs tracking-[0.14em] uppercase text-[#EFE6D5]/90">
          <span className="text-[#C48B3B] font-semibold whitespace-nowrap">{hotelName}</span>
          <span aria-hidden="true" className="text-[#EFE6D5]/35">
            ·
          </span>
          <span className="whitespace-nowrap truncate max-w-[140px] sm:max-w-none">
            {STAGE_LABELS[stage]}
          </span>
        </div>

        {/* Right Controls: Skip During Flight + Visible Close Button */}
        <div className="flex items-center gap-2.5 shrink-0">
          {!arrived && !useStaticFallback && (
            <button
              type="button"
              onClick={handleSkip}
              className="min-h-[44px] px-4 py-2 bg-[#241C1B]/90 border border-[#EFE6D5]/22 text-[#EFE6D5] text-xs font-semibold tracking-[0.16em] uppercase hover:bg-[#B85335] hover:border-[#B85335] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C48B3B]"
            >
              <SkipForward className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Skip To Destination</span>
              <span className="sm:hidden">Skip</span>
            </button>
          )}

          <button
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            aria-label="Close location experience and return to website"
            className="min-h-[44px] px-3.5 sm:px-4 bg-[#241C1B]/90 border border-[#EFE6D5]/22 text-[#EFE6D5] hover:bg-[#B85335] hover:border-[#B85335] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C48B3B]"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden sm:inline text-xs font-semibold tracking-[0.16em] uppercase">
              Close
            </span>
          </button>
        </div>
      </div>

      {/* Subtle Progress Hairline During Video Playback */}
      {useVideoMode && !arrived && (
        <div
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-[3px] bg-[#EFE6D5]/12 z-20"
          aria-hidden="true"
        >
          <div
            className="h-full bg-[#B85335] transition-[width] duration-200 ease-out"
            style={{ width: `${videoProgress}%` }}
          />
        </div>
      )}

      {/* LAYER 3: TERRACOTTA DESTINATION MARKER OVERLAY (Revealed on completion) */}
      {arrived && (
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.85, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute inset-x-0 top-[30%] sm:top-[36%] -translate-y-1/2 z-10 flex flex-col items-center"
        >
          <div className="relative flex flex-col items-center">
            <div className="relative flex items-center justify-center">
              <div className="w-16 h-16 border border-[#C48B3B]/45 rotate-45 flex items-center justify-center">
                <div className="w-11 h-11 bg-[#B85335] border border-[#EFE6D5]/75 shadow-xl flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-[#EFE6D5] -rotate-45" strokeWidth={2.2} />
                </div>
              </div>
            </div>
            <div className="w-[1px] h-7 bg-gradient-to-b from-[#EFE6D5]/80 to-[#B85335]" />
            <div className="bg-[#241C1B]/94 border border-[#EFE6D5]/20 px-4 py-1.5 mt-1 text-center shadow-lg">
              <span className="font-serif text-sm sm:text-base tracking-[0.14em] uppercase text-[#EFE6D5] whitespace-nowrap">
                {hotelName}
              </span>
            </div>
          </div>
        </motion.div>
      )}

      {/* LAYER 4: BOTTOM CHARCOAL EARTH ARRIVAL PANEL (Revealed on completion) */}
      {arrived && (
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: shouldReduceMotion ? 0 : 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="absolute bottom-4 sm:bottom-8 inset-x-3 sm:inset-x-6 z-20 flex justify-center"
        >
          <div className="w-full max-w-3xl bg-[#241C1B]/95 border border-[#EFE6D5]/18 shadow-2xl relative overflow-hidden">
            <OndelelaBorder variant="band" />
            <MakalaniPattern
              color="#EFE6D5"
              secondaryColor="#B85335"
              opacity={0.04}
              scale={1.0}
            />

            <div className="relative z-10 p-5 sm:p-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
              {/* Verified Property Name, Physical Address & Coordinates */}
              <div className="space-y-2 max-w-md">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#C48B3B]">
                  <span>Oshakati</span>
                  <span aria-hidden="true">·</span>
                  <span>{region}, Namibia</span>
                </div>

                <h2 className="font-serif text-2xl sm:text-4xl font-medium uppercase leading-tight text-[#EFE6D5] text-balance">
                  {hotelName}
                </h2>

                <p className="text-sm text-[#EFE6D5]/88 leading-relaxed">
                  {address}
                </p>

                <p className="text-xs text-[#EFE6D5]/65 font-mono tabular-nums tracking-wider">
                  {coordinates.label}
                </p>
              </div>

              {/* Action Buttons: GET DIRECTIONS + RETURN TO WEBSITE + REPLAY */}
              <div className="flex flex-col sm:flex-row md:flex-col lg:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] bg-[#B85335] text-[#EFE6D5] px-6 py-3 rounded-full text-xs font-semibold tracking-[0.18em] uppercase hover:bg-[#9E3B4B] transition-colors inline-flex items-center justify-center gap-2.5 shadow-lg whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C48B3B]"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Get Directions</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </a>

                <button
                  type="button"
                  onClick={handleClose}
                  className="min-h-[44px] bg-transparent border border-[#EFE6D5]/30 text-[#EFE6D5] px-6 py-3 rounded-full text-xs font-semibold tracking-[0.18em] uppercase hover:bg-[#EFE6D5] hover:text-[#241C1B] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C48B3B]"
                >
                  <span>Return To Website</span>
                </button>

                {!useStaticFallback && (
                  <button
                    type="button"
                    onClick={handleReplay}
                    aria-label="Replay location animation"
                    title="Replay location animation"
                    className="min-w-[44px] min-h-[44px] border border-[#EFE6D5]/18 text-[#EFE6D5]/80 hover:text-[#EFE6D5] hover:border-[#C48B3B] rounded-full transition-colors inline-flex items-center justify-center cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C48B3B]"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

export default LocationExperience;
