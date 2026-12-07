import React, { useMemo, useRef, type MouseEvent } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { HOTEL_CONFIG } from '../../hotel-config';
import { HOTEL_MEDIA } from '../../media-config';
import { MakalaniMedallion, OndelelaBorder } from './CulturalPatterns';
import {
  LiquidGlassWordmarkFooter,
  type GlassFooterContactColumn,
  type GlassFooterLinkGroup,
} from './ui/liquid-glass-wordmark-footer';

interface RochasLiquidGlassFooterProps {
  shouldReduceMotion: boolean | null;
  onNavigateHome: () => void;
  onOpenRoomsPage: () => void;
  onOpenRestaurantMenu: () => void;
  onJumpToChapter: (chapterIndex: number) => void;
  onJumpToSection: (sectionId: string) => void;
  onOpenLocationExperience: (triggerEl?: HTMLButtonElement | null) => void;
  onOpenBookingWithEmail: (email?: string) => void;
}

export function RochasLiquidGlassFooter({
  shouldReduceMotion,
  onNavigateHome,
  onOpenRoomsPage,
  onOpenRestaurantMenu,
  onJumpToChapter,
  onJumpToSection,
  onOpenLocationExperience,
  onOpenBookingWithEmail,
}: RochasLiquidGlassFooterProps) {
  const photoRef = useRef<HTMLDivElement>(null);
  const footerPhotoSrc = useMemo(() => encodeURI(HOTEL_MEDIA.exterior), []);

  const linkGroups: GlassFooterLinkGroup[] = useMemo(
    () => [
      {
        title: 'Experience',
        links: [
          {
            label: 'Rooms & Suites',
            href: '#rooms',
            onClick: (e: MouseEvent<HTMLAnchorElement>) => {
              e.preventDefault();
              onOpenRoomsPage();
            },
          },
          {
            label: 'Restaurant & Menu',
            href: '#restaurant',
            onClick: (e: MouseEvent<HTMLAnchorElement>) => {
              e.preventDefault();
              onOpenRestaurantMenu();
            },
          },
          {
            label: 'Conference Space',
            href: '#hospitality',
            onClick: (e: MouseEvent<HTMLAnchorElement>) => {
              e.preventDefault();
              onJumpToChapter(2);
            },
          },
          {
            label: 'Pool & Lounge',
            href: '#hospitality',
            onClick: (e: MouseEvent<HTMLAnchorElement>) => {
              e.preventDefault();
              onJumpToChapter(3);
            },
          },
        ],
      },
      {
        title: 'Hotel & Stay',
        links: [
          {
            label: 'Discover Rochas',
            href: '#discover',
            onClick: (e: MouseEvent<HTMLAnchorElement>) => {
              e.preventDefault();
              onJumpToSection('discover');
            },
          },
          {
            label: 'Guest Reviews',
            href: '#reviews',
            onClick: (e: MouseEvent<HTMLAnchorElement>) => {
              e.preventDefault();
              onJumpToSection('reviews');
            },
          },
          {
            label: 'Book Stay',
            href: '#book',
            onClick: (e: MouseEvent<HTMLAnchorElement>) => {
              e.preventDefault();
              onOpenBookingWithEmail();
            },
          },
        ],
      },
      {
        title: 'Connect',
        links: [
          {
            label: 'Show On Map',
            href: '#map',
            onClick: (e: MouseEvent<HTMLAnchorElement>) => {
              e.preventDefault();
              onOpenLocationExperience();
            },
          },
          {
            label: 'Facebook',
            href: HOTEL_CONFIG.socials.facebook,
            target: '_blank',
            rel: 'noopener noreferrer',
          },
          {
            label: 'Instagram',
            href: HOTEL_CONFIG.socials.instagram,
            target: '_blank',
            rel: 'noopener noreferrer',
          },
        ],
      },
    ],
    [
      onJumpToChapter,
      onJumpToSection,
      onOpenBookingWithEmail,
      onOpenLocationExperience,
      onOpenRestaurantMenu,
      onOpenRoomsPage,
    ]
  );

  const contactDetails: GlassFooterContactColumn[] = useMemo(
    () => [
      {
        icon: <MapPin aria-hidden="true" />,
        title: 'Address',
        lines: [
          { label: HOTEL_CONFIG.address },
          { label: `${HOTEL_CONFIG.region}, Namibia` },
        ],
        note: HOTEL_CONFIG.coordinates.label,
      },
      {
        icon: <Phone aria-hidden="true" />,
        title: 'Telephones',
        lines: [
          {
            prefix: 'Main:',
            label: HOTEL_CONFIG.phones[0],
            href: `tel:${HOTEL_CONFIG.phones[0].replace(/\s+/g, '')}`,
          },
          {
            prefix: 'Alternative:',
            label: HOTEL_CONFIG.phones[1],
            href: `tel:${HOTEL_CONFIG.phones[1].replace(/\s+/g, '')}`,
          },
        ],
      },
      {
        icon: <Mail aria-hidden="true" />,
        title: 'Reservations & Email',
        lines: [
          {
            label: HOTEL_CONFIG.emails.primary,
            href: `mailto:${HOTEL_CONFIG.emails.primary}`,
          },
          {
            label: HOTEL_CONFIG.emails.general,
            href: `mailto:${HOTEL_CONFIG.emails.general}`,
          },
        ],
        note: 'Direct enquiries welcome',
      },
    ],
    []
  );

  return (
    <div className="relative isolate w-full overflow-hidden bg-[#241C1B]">
      <OndelelaBorder variant="band" />

      <div
        ref={photoRef}
        aria-hidden="true"
        className="absolute inset-0 z-0 bg-cover bg-no-repeat"
        style={{
          backgroundImage: `url("${footerPhotoSrc}")`,
          backgroundPosition: '50% 45%',
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'linear-gradient(180deg, rgba(36, 28, 27, 0.50) 0%, rgba(36, 28, 27, 0.24) 45%, rgba(22, 18, 19, 0.65) 100%)',
        }}
      />

      <div className="relative z-10 w-[min(1140px,calc(100%-32px))] sm:w-[min(1140px,calc(100%-96px))] mx-auto py-10 sm:py-12">
        <LiquidGlassWordmarkFooter
          as="footer"
          headingAs="h2"
          wordmark="ROCHAS"
          brand="Rochas Hotel · Oshakati"
          brandHref="#"
          onBrandClick={(e) => {
            e.preventDefault();
            onNavigateHome();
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
          description="En-suite accommodation, dining, swimming pool, and conference facilities in northern Namibia."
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
          refractionImage={footerPhotoSrc}
          refractionTargetRef={photoRef}
          refractionOverlay="rgba(239, 230, 213, 0.18)"
          formPlaceholder="Your email for stay enquiries"
          formButtonLabel="Open booking enquiry"
          subscriptionNote="Opens our stay enquiry form with your email."
          onSubscribe={async (email) => {
            onOpenBookingWithEmail(email);
          }}
          groups={linkGroups}
          contactDetails={contactDetails}
          copyright={`© ${new Date().getFullYear()} ${HOTEL_CONFIG.name}. All rights reserved. Oshakati, Namibia.`}
          bottomActionLabel="Show On Map"
          bottomActionIcon={<MapPin />}
          onBottomAction={() => onOpenLocationExperience()}
        />
      </div>
    </div>
  );
}
