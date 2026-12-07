/**
 * Structured Hospitality Chapters for Rochas Hotel (SLEEP · EAT · MEET · PLAY)
 * Grounded strictly in verified hotel configuration and local property photography.
 */

import { HOTEL_CONFIG } from '../../hotel-config';
import { HOTEL_MEDIA } from '../../media-config';
import { ROCHAS_TOKENS } from '../design-system/tokens';

export type HospitalityChapterId = 'sleep' | 'eat' | 'meet' | 'play';

export interface HospitalityHighlight {
  label: string;
  detail: string;
}

export interface HospitalityChapter {
  id: HospitalityChapterId;
  code: string;
  heading: 'SLEEP' | 'EAT' | 'MEET' | 'PLAY';
  kicker: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  accentColor: string;
  highlights: HospitalityHighlight[];
  notice?: string;
  ctaLabel: string;
  bookingService: 'En-Suite Guest Room' | 'Dining Reservation' | 'Conference & Event Space';
  anchorHashes: string[];
}

export const HOSPITALITY_CHAPTERS: HospitalityChapter[] = [
  {
    id: 'sleep',
    code: '01',
    heading: 'SLEEP',
    kicker: 'Accommodation',
    title: 'Your Space. Your Comfort.',
    description:
      'Settle into comfortable en-suite accommodation along Main Road in Evululuko, designed for quiet rest after travel or a full day in Oshakati. Selected rooms overlook the hotel garden grounds or swimming pool.',
    image: HOTEL_MEDIA.bedroom1,
    imageAlt: 'Rochas Hotel garden grounds and guest room wing in Oshakati, Namibia',
    imageCaption: 'Main Road, Evululuko area, Oshakati · En-suite guest rooms',
    accentColor: ROCHAS_TOKENS.colors.terracotta,
    highlights: [
      { label: 'En-Suite Bathrooms', detail: 'Private shower and wardrobe space' },
      { label: 'In-Room Entertainment', detail: 'Television and mini refrigerator' },
      { label: 'Climate Control', detail: 'Air conditioning in guest rooms' },
      { label: 'Connectivity', detail: 'High-speed Wi-Fi across the property' },
    ],
    notice: HOTEL_CONFIG.notices.pricingNote,
    ctaLabel: 'Book Your Stay',
    bookingService: 'En-Suite Guest Room',
    anchorHashes: ['accommodation', 'sleep', 'rooms'],
  },
  {
    id: 'eat',
    code: '02',
    heading: 'EAT',
    kicker: 'Restaurant & Bar',
    title: 'Good Food. Good Company.',
    description:
      'Warm hospitality continues around the table. Enjoy freshly prepared meals at the on-site restaurant, gather for refreshments at the bar, or request room service in the privacy of your accommodation.',
    image: HOTEL_MEDIA.pool,
    imageAlt: 'Plated hot meal served at the Rochas Hotel restaurant in Oshakati',
    imageCaption: 'Rochas Restaurant & Bar · On-site dining for guests and visitors',
    accentColor: ROCHAS_TOKENS.colors.ondelelaRose,
    highlights: [
      { label: 'On-Site Restaurant', detail: 'Welcoming hotel guests and local visitors' },
      { label: 'Bar & Refreshments', detail: 'Relaxed social setting in Oshakati' },
      { label: 'Room Service', detail: 'Convenient in-room dining available' },
    ],
    notice: HOTEL_CONFIG.notices.diningNote,
    ctaLabel: 'Restaurant Menu',
    bookingService: 'Dining Reservation',
    anchorHashes: ['dining', 'eat'],
  },
  {
    id: 'meet',
    code: '03',
    heading: 'MEET',
    kicker: 'Conferences & Events',
    title: 'Spaces To Gather.',
    description:
      'Host workshops, seminars, and business meetings in northern Namibia with flexible conference facilities accommodating up to 100 people, supported by on-site dining and hospitality.',
    image: HOTEL_MEDIA.hero,
    imageAlt: 'Rochas Hotel main arrival facade and conference entrance in Oshakati',
    imageCaption: 'Conference & Business Facilities · Main Road, Oshakati',
    accentColor: ROCHAS_TOKENS.colors.ochre,
    highlights: [
      { label: 'Up To 100 Delegates', detail: 'Capacity subject to event confirmation' },
      { label: 'High-Speed Wi-Fi', detail: 'Reliable internet connectivity' },
      { label: 'Event Catering', detail: 'On-site restaurant and refreshment support' },
    ],
    notice: 'Room setup, catering preferences, and availability confirmed directly with our events desk.',
    ctaLabel: 'Enquire Event Space',
    bookingService: 'Conference & Event Space',
    anchorHashes: ['conferences', 'meet'],
  },
  {
    id: 'play',
    code: '04',
    heading: 'PLAY',
    kicker: 'Pool & Leisure',
    title: 'Take A Moment. Make It Yours.',
    description:
      'Step outdoors into the warm northern Namibian sun. Unwind beside the outdoor swimming pool, linger in the shaded garden seating areas, or enjoy quiet company across the grounds.',
    image: HOTEL_MEDIA.restaurant,
    imageAlt: 'Rochas Hotel outdoor swimming pool and shaded seating area in Oshakati',
    imageCaption: 'Outdoor Swimming Pool & Garden Grounds · Oshakati, Namibia',
    accentColor: ROCHAS_TOKENS.colors.terracotta,
    highlights: [
      { label: 'Swimming Pool', detail: 'Outdoor pool and sunlit deck' },
      { label: 'Garden Grounds', detail: 'Shaded outdoor tables and seating' },
      { label: 'Bar Access', detail: 'Chilled refreshments nearby' },
    ],
    notice: 'Access to leisure grounds included for resident guests during their stay.',
    ctaLabel: 'Plan Your Stay',
    bookingService: 'En-Suite Guest Room',
    anchorHashes: ['relax', 'play'],
  },
];
