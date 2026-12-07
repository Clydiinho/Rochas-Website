/**
 * Reusable Guest Testimonial Data for Rochas Hotel
 * Strictly grounded: replace placeholder slots only with verified customer reviews
 * and approved source labels supplied by Rochas Hotel.
 */

export interface GuestReview {
  id: string;
  /** Testimonial body copy. Keep factual and verified. */
  quote: string;
  /** Verified guest name or approved anonymous label. */
  guestName: string;
  /** Optional verified platform/source label (e.g. "Google Reviews", "Booking.com"). */
  verifiedSource?: string;
  /** Set to true ONLY when a verified 5-star rating exists for this review. */
  verifiedFiveStar?: boolean;
  /** Subtle section/topic tag for editorial context. */
  topic?: string;
  /** Preferred paper surface tint. */
  surface?: 'white' | 'cream';
  /** Restrained cultural accent hue. */
  accent?: 'terracotta' | 'rose' | 'sand' | 'oshana';
}

export const ROCHAS_GUEST_REVIEWS: GuestReview[] = [
  {
    id: 'review-slot-1',
    quote: 'Guest testimonial will appear here.',
    guestName: 'Rochas Hotel Guest',
    verifiedFiveStar: false,
    topic: 'Accommodation',
    surface: 'white',
    accent: 'oshana',
  },
  {
    id: 'review-slot-2',
    quote: 'Guest testimonial will appear here.',
    guestName: 'Rochas Hotel Guest',
    verifiedFiveStar: false,
    topic: 'Hospitality',
    surface: 'cream',
    accent: 'terracotta',
  },
  {
    id: 'review-slot-3',
    quote: 'Guest testimonial will appear here.',
    guestName: 'Rochas Hotel Guest',
    verifiedFiveStar: false,
    topic: 'Restaurant & Bar',
    surface: 'white',
    accent: 'rose',
  },
  {
    id: 'review-slot-4',
    quote: 'Guest testimonial will appear here.',
    guestName: 'Rochas Hotel Guest',
    verifiedFiveStar: false,
    topic: 'Conferences',
    surface: 'cream',
    accent: 'sand',
  },
  {
    id: 'review-slot-5',
    quote: 'Guest testimonial will appear here.',
    guestName: 'Rochas Hotel Guest',
    verifiedFiveStar: false,
    topic: 'Pool & Grounds',
    surface: 'white',
    accent: 'terracotta',
  },
];
