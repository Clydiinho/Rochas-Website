/**
 * Unified Full-Screen Lightbox Modal
 * Supports touch-swipe navigation on mobile, keyboard navigation (Escape, ArrowLeft, ArrowRight),
 * previous/next controls, image counter, and close button.
 */

import React, { useEffect, useRef } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { OndelelaBorder } from './CulturalPatterns';

export interface LightboxItem {
  src: string;
  title: string;
  subtitle?: string;
}

interface LightboxModalProps {
  items: LightboxItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export function LightboxModal({
  items,
  activeIndex,
  onClose,
  onChangeIndex,
}: LightboxModalProps) {
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const isOpen = activeIndex !== null && items.length > 0;
  const safeIndex = isOpen ? ((activeIndex % items.length) + items.length) % items.length : 0;
  const currentItem = isOpen ? items[safeIndex] : null;
  const hasMultiple = items.length > 1;

  const handlePrev = () => {
    if (!hasMultiple) return;
    onChangeIndex((safeIndex - 1 + items.length) % items.length);
  };

  const handleNext = () => {
    if (!hasMultiple) return;
    onChangeIndex((safeIndex + 1) % items.length);
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  if (!isOpen || !currentItem) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;

    // Horizontal swipe threshold (45px) and ensure horizontal intent outweighs vertical scroll
    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={currentItem.title}
      className="fixed inset-0 z-50 bg-[#241C1B]/95 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8 select-none"
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Bar */}
      <div
        className="w-full max-w-6xl flex items-center justify-between mb-4 text-[#EFE6D5]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-4">
          {hasMultiple && (
            <span className="font-serif text-sm tracking-[0.24em] text-[#C48B3B]">
              {String(safeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </span>
          )}
          <span className="text-xs uppercase tracking-[0.2em] text-[#EFE6D5]/75 hidden sm:inline">
            {currentItem.title}
          </span>
        </div>

        <button
          onClick={onClose}
          className="w-11 h-11 rounded-full border border-[#EFE6D5]/25 flex items-center justify-center text-[#EFE6D5] hover:bg-[#B85335] hover:border-[#B85335] transition-colors cursor-pointer"
          aria-label="Close lightbox"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Image Frame */}
      <div
        className="relative w-full max-w-5xl flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        {hasMultiple && (
          <button
            onClick={handlePrev}
            className="hidden sm:flex absolute left-3 md:-left-16 w-11 h-11 rounded-full bg-[#241C1B]/80 border border-[#EFE6D5]/25 items-center justify-center text-[#EFE6D5] hover:bg-[#B85335] hover:border-[#B85335] transition-colors z-10 cursor-pointer"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div className="bg-[#2E2321] border border-[#EFE6D5]/15 shadow-2xl overflow-hidden max-w-full">
          <img
            src={currentItem.src}
            alt={currentItem.title}
            className="max-w-full max-h-[72dvh] object-contain mx-auto block"
          />
          <OndelelaBorder variant="subtle" opacity={0.85} />
          <div className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#241C1B]">
            <div>
              <p className="font-serif text-base text-[#EFE6D5]">{currentItem.title}</p>
              {currentItem.subtitle && (
                <p className="text-xs text-[#EFE6D5]/70 mt-0.5">{currentItem.subtitle}</p>
              )}
            </div>
            {hasMultiple && (
              <div className="flex sm:hidden items-center gap-2 pt-1">
                <button
                  onClick={handlePrev}
                  className="px-3 py-1.5 border border-[#EFE6D5]/25 text-xs uppercase tracking-[0.16em] text-[#EFE6D5]"
                  aria-label="Previous image"
                >
                  Prev
                </button>
                <button
                  onClick={handleNext}
                  className="px-3 py-1.5 border border-[#EFE6D5]/25 text-xs uppercase tracking-[0.16em] text-[#EFE6D5]"
                  aria-label="Next image"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>

        {hasMultiple && (
          <button
            onClick={handleNext}
            className="hidden sm:flex absolute right-3 md:-right-16 w-11 h-11 rounded-full bg-[#241C1B]/80 border border-[#EFE6D5]/25 items-center justify-center text-[#EFE6D5] hover:bg-[#B85335] hover:border-[#B85335] transition-colors z-10 cursor-pointer"
            aria-label="Next image"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Swipe Hint on Mobile */}
      {hasMultiple && (
        <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-[#EFE6D5]/55 sm:hidden">
          Swipe left or right to browse
        </p>
      )}
    </div>
  );
}
