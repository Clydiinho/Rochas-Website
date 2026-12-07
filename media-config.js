/**
 * Rochas Hotel Media Configuration
 * Centralized registry for all imagery and video assets.
 * Updated with user-uploaded photographs.
 */

export const HOTEL_MEDIA = {
  hero: "./assets/placeholders/hero image.jpg",
  exterior: "./assets/placeholders/hero image.jpg",
  pool: "./assets/placeholders/Round Pill Photos 1.jpg",
  bedroom1: "./assets/placeholders/Tall Portrait Image.jpg",
  bedroom2: "./assets/placeholders/Tall Portrait Image.jpg",
  restaurant: "./assets/placeholders/Round Pill Photos 2.jpg",
  dining: "./assets/placeholders/Round Pill Photos 2.jpg",
  conference: "./assets/placeholders/Tall Portrait Image.jpg",
  experience1: "./assets/placeholders/Round Pill Photos 1.jpg",
  experience2: "./assets/placeholders/Round Pill Photos 2.jpg",
  portrait: "./assets/placeholders/Tall Portrait Image.jpg",
  
  heroVideo: "",
  introductionVideo: "",
  locationVideoDesktop: "/assets/rochas%20hotel%20location%20website.mp4",
  locationVideoMobile: "/assets/rochas%20hotel%20location%20website.mp4",
  locationPoster: "",
  locationFallbackMap: "./assets/placeholders/hero image.jpg"
};

export function getMediaUrl(key) {
  return HOTEL_MEDIA[key] || "./assets/placeholders/hero image.jpg";
}
