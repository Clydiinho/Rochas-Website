import React, { useEffect, useMemo, useRef } from 'react';
import { MapPin } from 'lucide-react';
import { HOTEL_CONFIG } from '../../hotel-config';
import { HOTEL_MEDIA } from '../../media-config';
import { MakalaniMedallion } from './CulturalPatterns';
import {
  LiquidGlassWordmarkFooter,
  type GlassFooterLinkGroup,
} from './ui/liquid-glass-wordmark-footer';

interface RochasLiquidGlassHeroProps {
  shouldReduceMotion: boolean | null;
  heroHeader?: React.ReactNode;
  onHeroVisibilityChange: (pastHero: boolean) => void;
  onOpenLocationExperience: (triggerEl?: HTMLButtonElement | null) => void;
  onOpenRoomsPage: () => void;
  onOpenRestaurantMenu: () => void;
  onJumpToChapter: (chapterIndex: number) => void;
  onJumpToSection: (sectionId: string) => void;
  onOpenBookingWithEmail: (email?: string) => void;
}

export function RochasLiquidGlassHero({
  shouldReduceMotion,
  heroHeader,
  onHeroVisibilityChange,
  onOpenLocationExperience,
  onOpenRoomsPage,
  onOpenRestaurantMenu,
  onJumpToChapter,
  onJumpToSection,
  onOpenBookingWithEmail,
}: RochasLiquidGlassHeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);

  const heroPhotoSrc = useMemo(() => encodeURI(HOTEL_MEDIA.hero), []);

  useEffect(() => {
    const updateVisibility = () => {
      const el = heroRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const pastHero = rect.bottom <= window.innerHeight * 0.28;
      onHeroVisibilityChange(pastHero);
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, [onHeroVisibilityChange]);

  const groups: GlassFooterLinkGroup[] = useMemo(
    () => [
      {
        title: 'Explore',
        links: [
          {
            label: 'Rooms & Suites',
            href: '#rooms',
            onClick: (e) => {
              e.preventDefault();
              onOpenRoomsPage();
            },
          },
          {
            label: 'Restaurant Menu',
            href: '#hospitality',
            onClick: (e) => {
              e.preventDefault();
              onOpenRestaurantMenu();
            },
          },
          {
            label: 'Conference Space',
            href: '#hospitality',
            onClick: (e) => {
              e.preventDefault();
              onJumpToChapter(2);
            },
          },
          {
            label: 'Pool & Lounge',
            href: '#hospitality',
            onClick: (e) => {
              e.preventDefault();
              onJumpToChapter(3);
            },
          },
        ],
      },
      {
        title: 'Oshakati',
        links: [
          {
            label: 'Discover Rochas',
            href: '#discover',
            onClick: (e) => {
              e.preventDefault();
              onJumpToSection('discover');
            },
          },
          {
            label: 'Guest Reviews',
            href: '#reviews',
            onClick: (e) => {
              e.preventDefault();
              onJumpToSection('reviews');
            },
          },
          {
            label: 'Plan Your Visit',
            href: '#location',
            onClick: (e) => {
              e.preventDefault();
              onJumpToSection('location');
            },
          },
        ],
      },
      {
        title: 'Direct Contact',
        links: [
          {
            label: 'Book Stay',
            href: '#location',
            onClick: (e) => {
              e.preventDefault();
              onOpenBookingWithEmail();
            },
          },
          {
            label: HOTEL_CONFIG.phones[0],
            href: `tel:${HOTEL_CONFIG.phones[0].replace(/\s+/g, '')}`,
          },
          {
            label: 'Email Reservations',
            href: `mailto:${HOTEL_CONFIG.emails.primary}`,
          },
        ],
      },
    ],
    [
      onOpenRoomsPage,
      onOpenRestaurantMenu,
      onJumpToChapter,
      onJumpToSection,
      onOpenBookingWithEmail,
    ]
  );

  return (
    <section
      id="hero"
      ref={heroRef}
      aria-label="Rochas Hotel Oshakati"
      className="relative isolate min-h-[100dvh] w-full flex flex-col justify-between overflow-hidden bg-[#241C1B]"
    >
      {/* Full-bleed background photograph sampled by Liquid Glass optics and WebGL wordmark */}
      <div
        ref={photoRef}
        aria-hidden="true"
        className="absolute inset-0 z-0 bg-cover bg-no-repeat"
        style={{
          backgroundImage: `url("${heroPhotoSrc}")`,
          backgroundPosition: '50% 42%',
        }}
      />

      {/* Atmospheric warm umber scrim so editorial glass card maintains high contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'linear-gradient(180deg, rgba(36, 28, 27, 0.42) 0%, rgba(36, 28, 27, 0.16) 40%, rgba(36, 28, 27, 0.48) 100%)',
        }}
      />

      {/* Initial Hero Navigation Header */}
      {heroHeader}

      {/* Centered Liquid Glass Wordmark Hero Card */}
      <div className="relative z-20 w-[min(1140px,calc(100%-32px))] sm:w-[min(1140px,calc(100%-80px))] mx-auto pt-4 pb-8 sm:pt-6 sm:pb-12 my-auto">
        <LiquidGlassWordmarkFooter
          as="div"
          headingAs="h1"
          wordmark="ROCHAS"
          brand="Rochas Hotel · Oshakati"
          brandHref="#discover"
          onBrandClick={(e) => {
            e.preventDefault();
            onJumpToSection('discover');
          }}
          brandIcon={
            <MakalaniMedallion
              size={26}
              color="#381E22"
              accentColor="#B85335"
              secondaryAccent="#9E3B4B"
              label=""
            />
          }
          title={HOTEL_CONFIG.tagline}
          description={HOTEL_CONFIG.positioning}
          theme="light"
          motion={!shouldReduceMotion}
          glass={{
            blur: 20,
            opacity: 0.28,
            saturation: 1.35,
            edge: 0.85,
            distortion: 36,
            tint: '#EFE6D5',
          }}
          accent="#B85335"
          refractionImage={heroPhotoSrc}
          refractionTargetRef={photoRef}
          refractionOverlay="rgba(239, 230, 213, 0.16)"
          formPlaceholder="Your email to check availability"
          formButtonLabel="Request availability"
          subscriptionNote="Direct stay, dining, and conference enquiries."
          onSubscribe={async (email) => {
            onOpenBookingWithEmail(email);
          }}
          groups={groups}
          copyright={HOTEL_CONFIG.address}
          bottomActionLabel="Show on Map"
          bottomActionIcon={<MapPin />}
          onBottomAction={() => onOpenLocationExperience()}
        />
      </div>
    </section>
  );
}
