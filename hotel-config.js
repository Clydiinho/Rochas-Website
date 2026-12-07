/**
 * Rochas Hotel Configuration
 * Centralized hotel information, verified details, contact points, and amenities.
 */

export const HOTEL_CONFIG = {
  name: "Rochas Hotel",
  tagline: "A place to feel at home.",
  location: "Oshakati, Namibia",
  region: "Oshana Region",
  address: "Main Road, Evululuko area, Oshakati, Namibia",
  googleMapsUrl: "https://maps.app.goo.gl/yCwHmD1pdm5RCfS56",
  coordinates: {
    lat: -17.7855,
    lng: 15.7124,
    label: "17°47'08\"S 15°42'45\"E"
  },
  phones: [
    "+264 65 222 038",
    "+264 65 222 036"
  ],
  emails: {
    primary: "reservations@rochatshotel.com",
    general: "info@rochatshotel.com"
  },
  positioning: "A welcoming hospitality destination in northern Namibia offering comfortable en-suite accommodation, dining, relaxation, and business facilities.",
  verifiedAmenities: [
    { title: "En-Suite Accommodation", description: "Private bathrooms, comfortable bedding, and wardrobe space." },
    { title: "In-Room Entertainment", description: "Television and mini refrigerators in guest rooms." },
    { title: "Climate Control", description: "Air conditioning in accommodation listings." },
    { title: "Swimming Pool", description: "Outdoor pool and relaxation area for guests." },
    { title: "Dining & Bar", description: "On-site restaurant, bar, and room service." },
    { title: "Conference Facilities", description: "Flexible meeting and conference spaces catering for up to 100 people." },
    { title: "High-Speed Wi-Fi", description: "Reliable internet connectivity across the property." }
  ],
  socials: {
    facebook: "https://facebook.com/rochashotel",
    instagram: "https://instagram.com/rochashotel"
  },
  notices: {
    pricingNote: "Accommodation rates and exact room categories vary by seasonal availability. Contact reservations for direct quotations.",
    diningNote: "Restaurant opening hours and daily specials available upon request."
  }
};
