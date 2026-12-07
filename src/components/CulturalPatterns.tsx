/**
 * Reusable Namibian Cultural Pattern & Motif System
 * Inspired by Aawambo Makalani palm basketry (Oontungwa), Ondelela striped textiles,
 * and northern Namibian clay pottery geometry.
 */

import React, { useId } from 'react';
import { ROCHAS_TOKENS } from '../design-system/tokens';

interface MakalaniPatternProps {
  color?: string;
  secondaryColor?: string;
  opacity?: number;
  scale?: number;
  className?: string;
}

/**
 * Repeating geometric diamond & chevron weave pattern (Makalani palm basketry).
 * Adjustable color, secondaryColor, opacity, scale, and positioning className.
 */
export function MakalaniPattern({
  color = ROCHAS_TOKENS.colors.ink,
  secondaryColor = ROCHAS_TOKENS.colors.terracotta,
  opacity = 0.06,
  scale = 1,
  className = 'inset-0',
}: MakalaniPatternProps) {
  const uid = useId().replace(/:/g, '');
  const patternId = `makalani-weave-${uid}`;
  const size = 48 * scale;

  return (
    <div
      className={`pointer-events-none absolute overflow-hidden ${className}`}
      style={{ opacity }}
      aria-hidden="true"
    >
      <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id={patternId}
            width={size}
            height={size}
            patternUnits="userSpaceOnUse"
          >
            {/* Outer Makalani diamond */}
            <path
              d={`M ${size / 2} 2 L ${size - 2} ${size / 2} L ${size / 2} ${size - 2} L 2 ${size / 2} Z`}
              fill="none"
              stroke={color}
              strokeWidth={1}
            />
            {/* Inner woven diamond */}
            <path
              d={`M ${size / 2} ${size * 0.25} L ${size * 0.75} ${size / 2} L ${size / 2} ${size * 0.75} L ${size * 0.25} ${size / 2} Z`}
              fill="none"
              stroke={secondaryColor}
              strokeWidth={0.9}
            />
            {/* Center basketry knot */}
            <circle cx={size / 2} cy={size / 2} r={1.5 * scale} fill={secondaryColor} />
            {/* Corner chevron accents */}
            <path
              d={`M 0 ${size * 0.2} L ${size * 0.2} 0 M ${size * 0.8} 0 L ${size} ${size * 0.2} M 0 ${size * 0.8} L ${size * 0.2} ${size} M ${size * 0.8} ${size} L ${size} ${size * 0.8}`}
              fill="none"
              stroke={color}
              strokeWidth={0.7}
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}

interface OndelelaBorderProps {
  variant?: 'subtle' | 'accent' | 'band';
  opacity?: number;
  className?: string;
}

/**
 * Horizontal textile stripe border inspired by Aawambo Ondelela cloth rhythms.
 * Combines Terracotta, Ondelela Rose, Savanna Ochre, and Deep Ink in restrained proportions.
 */
export function OndelelaBorder({
  variant = 'subtle',
  opacity = 1,
  className = '',
}: OndelelaBorderProps) {
  if (variant === 'band') {
    return (
      <div
        className={`w-full flex flex-col gap-[2px] ${className}`}
        style={{ opacity }}
        aria-hidden="true"
      >
        <div className="h-[2px] w-full bg-[#B85335]" />
        <div className="h-[1px] w-full bg-[#C48B3B]/70" />
        <div className="h-[3px] w-full bg-[#9E3B4B]" />
        <div className="h-[1px] w-full bg-[#C48B3B]/70" />
        <div className="h-[1px] w-full bg-[#381E22]/30" />
      </div>
    );
  }

  if (variant === 'accent') {
    return (
      <div
        className={`flex items-center gap-1.5 ${className}`}
        style={{ opacity }}
        aria-hidden="true"
      >
        <span className="h-[2px] w-8 bg-[#B85335]" />
        <span className="h-[2px] w-3 bg-[#9E3B4B]" />
        <span className="h-[2px] w-1.5 bg-[#C48B3B]" />
      </div>
    );
  }

  return (
    <div
      className={`w-full flex h-[2px] overflow-hidden ${className}`}
      style={{ opacity }}
      aria-hidden="true"
    >
      <div className="w-1/4 bg-[#B85335]/60" />
      <div className="w-1/12 bg-[#C48B3B]/70" />
      <div className="w-1/3 bg-[#9E3B4B]/65" />
      <div className="w-1/12 bg-[#C48B3B]/70" />
      <div className="w-1/4 bg-[#381E22]/25" />
    </div>
  );
}

interface MakalaniMedallionProps {
  size?: number;
  color?: string;
  accentColor?: string;
  secondaryAccent?: string;
  label?: string;
  className?: string;
}

/**
 * Woven basketry medallion inspired by the radiating spiral of Aawambo Oontungwa baskets.
 */
export function MakalaniMedallion({
  size = 76,
  color = ROCHAS_TOKENS.colors.ink,
  accentColor = ROCHAS_TOKENS.colors.terracotta,
  secondaryAccent = ROCHAS_TOKENS.colors.ondelelaRose,
  label = 'RH',
  className = '',
}: MakalaniMedallionProps) {
  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full"
        aria-hidden="true"
      >
        {/* Outer basket rim */}
        <circle cx="50" cy="50" r="46" fill="none" stroke={accentColor} strokeWidth="1.5" />
        {/* Woven radial stitches */}
        <circle
          cx="50"
          cy="50"
          r="41"
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeDasharray="1.5 5.6"
          strokeOpacity="0.45"
        />
        {/* Inner diamond frame */}
        <polygon
          points="50,14 86,50 50,86 14,50"
          fill="none"
          stroke={secondaryAccent}
          strokeWidth="1"
          strokeOpacity="0.65"
        />
        {/* Inner circle */}
        <circle cx="50" cy="50" r="24" fill="none" stroke={accentColor} strokeWidth="1" strokeOpacity="0.7" />
      </svg>
      <span
        className="absolute font-serif text-xs font-medium tracking-[0.16em] uppercase"
        style={{ color: accentColor }}
      >
        {label}
      </span>
    </div>
  );
}

interface MakalaniCornerFrameProps {
  color?: string;
  accentColor?: string;
  className?: string;
}

/**
 * Restrained architectural geometric corner markers for editorial imagery.
 */
export function MakalaniCornerFrame({
  color = ROCHAS_TOKENS.colors.canvas,
  accentColor = ROCHAS_TOKENS.colors.terracotta,
  className = '',
}: MakalaniCornerFrameProps) {
  return (
    <div className={`pointer-events-none absolute inset-4 sm:inset-6 ${className}`} aria-hidden="true">
      {/* Top Left */}
      <div className="absolute top-0 left-0 w-7 h-7 border-t border-l" style={{ borderColor: color, opacity: 0.45 }}>
        <span className="absolute -top-[3px] -left-[3px] w-1.5 h-1.5 rotate-45" style={{ backgroundColor: accentColor }} />
      </div>
      {/* Top Right */}
      <div className="absolute top-0 right-0 w-7 h-7 border-t border-r" style={{ borderColor: color, opacity: 0.45 }}>
        <span className="absolute -top-[3px] -right-[3px] w-1.5 h-1.5 rotate-45" style={{ backgroundColor: accentColor }} />
      </div>
      {/* Bottom Left */}
      <div className="absolute bottom-0 left-0 w-7 h-7 border-b border-l" style={{ borderColor: color, opacity: 0.45 }}>
        <span className="absolute -bottom-[3px] -left-[3px] w-1.5 h-1.5 rotate-45" style={{ backgroundColor: accentColor }} />
      </div>
      {/* Bottom Right */}
      <div className="absolute bottom-0 right-0 w-7 h-7 border-b border-r" style={{ borderColor: color, opacity: 0.45 }}>
        <span className="absolute -bottom-[3px] -right-[3px] w-1.5 h-1.5 rotate-45" style={{ backgroundColor: accentColor }} />
      </div>
    </div>
  );
}
