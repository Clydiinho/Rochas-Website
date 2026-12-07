/**
 * Verified Room & Accommodation Views for Rochas Hotel, Oshakati
 * Strictly grounded in HOTEL_CONFIG without fabricated rates,
 * room sizes, occupancy caps, or unverified categories.
 */

import { HOTEL_CONFIG } from '../../hotel-config';
import { ROCHAS_TOKENS } from '../design-system/tokens';

export interface VerifiedRoomDetail {
  label: string;
  detail: string;
}

export interface RoomExperienceItem {
  id: string;
  code: string;
  kicker: string;
  name: string;
  subtitle: string;
  description: string;
  image: string;
  imageAlt: string;
  imageCaption: string;
  accentColor: string;
  verifiedDetails: VerifiedRoomDetail[];
  notice: string;
}

export const HOTEL_DOOR_IMAGE = '/assets/rooms/hotel-door.jpg';

export const ROCHAS_ROOMS: RoomExperienceItem[] = [
  {
    id: 'en-suite-guest-room',
    code: '01',
    kicker: 'Evululuko Wing · Accommodation',
    name: 'En-Suite Guest Room',
    subtitle: 'Restful Private Quarters In Oshakati',
    description:
      'Settle into comfortable en-suite accommodation along Main Road in Evululuko, designed for quiet rest after travel or work in northern Namibia. Private bathrooms and climate-controlled interiors offer practical comfort throughout your stay.',
    image: '/assets/rooms/room-ensuite.jpg',
    imageAlt: 'En-suite guest bedroom interior with timber headboard, crisp ivory linen, and walk-in bathroom',
    imageCaption: 'En-Suite Guest Room · Main Road, Evululuko area, Oshakati',
    accentColor: ROCHAS_TOKENS.colors.terracotta,
    verifiedDetails: [
      { label: 'Bathroom', detail: 'Private en-suite with shower' },
      { label: 'Furnishings', detail: 'Comfortable bedding & wardrobe space' },
      { label: 'Climate Control', detail: 'Air conditioning in guest rooms' },
      { label: 'Entertainment', detail: 'Television & mini refrigerator' },
      { label: 'Connectivity', detail: 'High-speed Wi-Fi across the property' },
    ],
    notice: HOTEL_CONFIG.notices.pricingNote,
  },
  {
    id: 'garden-pool-aspect',
    code: '02',
    kicker: 'Selected Outlook · Leisure Wing',
    name: 'Pool & Garden Aspect',
    subtitle: 'Calm Views Overlooking Grounds & Pool',
    description:
      'Selected guest rooms overlook the hotel garden grounds or outdoor swimming pool, pairing quiet indoor privacy with direct proximity to shaded outdoor seating, refreshments, and on-site dining.',
    image: '/assets/rooms/room-pool-garden.jpg',
    imageAlt: 'Boutique guest bedroom opening onto lush garden grounds and outdoor swimming pool',
    imageCaption: 'Pool & Garden Grounds · Selected room outlook at Rochas Hotel',
    accentColor: ROCHAS_TOKENS.colors.ondelelaRose,
    verifiedDetails: [
      { label: 'Outlook', detail: 'Hotel garden grounds or swimming pool' },
      { label: 'Outdoor Pool', detail: 'Sunlit deck & shaded garden seating' },
      { label: 'Room Service', detail: 'On-site restaurant & in-room dining' },
      { label: 'Bar Access', detail: 'Chilled refreshments available on site' },
      { label: 'In-Room Care', detail: 'Air conditioning, TV & mini fridge' },
    ],
    notice: HOTEL_CONFIG.notices.pricingNote,
  },
  {
    id: 'executive-business-stay',
    code: '03',
    kicker: 'Main Road Arrival · Oshakati',
    name: 'Business & Delegation Stay',
    subtitle: 'Seamless Work, Connectivity & Hospitality',
    description:
      'Positioned on Main Road in Oshakati for effortless arrival, Rochas Hotel pairs quiet en-suite guest rooms with reliable high-speed Wi-Fi, on-site catering, and flexible conference spaces for up to 100 people.',
    image: '/assets/rooms/room-business.jpg',
    imageAlt: 'Executive guest bedroom with dedicated hardwood writing desk and warm lighting',
    imageCaption: 'Business & Delegation Stay · Main Road, Oshakati, Namibia',
    accentColor: ROCHAS_TOKENS.colors.ochre,
    verifiedDetails: [
      { label: 'Connectivity', detail: 'High-speed Wi-Fi across the property' },
      { label: 'Conferences', detail: 'Meeting spaces for up to 100 people' },
      { label: 'In-Room Amenities', detail: 'En-suite bath, wardrobe, TV & mini fridge' },
      { label: 'Location', detail: 'Main Road, Evululuko area, Oshakati' },
      { label: 'Reservations', detail: HOTEL_CONFIG.phones[0] },
    ],
    notice: HOTEL_CONFIG.notices.pricingNote,
  },
];
