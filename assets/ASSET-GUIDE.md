# Rochas Hotel Asset Guide

Welcome to the asset guide for the Rochas Hotel digital experience. This document outlines how to manage, replace, and configure photographs, videos, and visual assets.

---

## 1. Directory Structure

- `assets/images/`: Upload all high-resolution hotel photographs here (JPEG/WebP format recommended).
- `assets/video/`: Upload optional background videos here (MP4 format).
- `assets/placeholders/`: Contains custom SVG placeholders currently used across the website.
- `assets/icons/`: Custom SVG icons.

---

## 2. Media Inventory & Image Mapping

| Configuration Key | Description / Section | Recommended Aspect Ratio | Recommended Resolution |
|-------------------|----------------------|--------------------------|------------------------|
| `hero` | Section 01: Cinematic Hero background | 16:9 widescreen | 1920 × 1080 px |
| `exterior` | Hotel exterior & arrival | 16:9 widescreen | 1600 × 900 px |
| `pool` | Swimming pool & relaxation | 4:3 or 16:9 | 1200 × 900 px |
| `bedroom1` | Primary accommodation showcase | 16:9 widescreen | 1600 × 1000 px |
| `bedroom2` | Supporting guest room view | 4:3 standard | 1000 × 750 px |
| `restaurant` | On-site restaurant interior | 16:9 widescreen | 1600 × 900 px |
| `dining` | Bar & dining details | 4:3 standard | 1000 × 750 px |
| `conference` | Conference & events facility | 16:9 widescreen | 1600 × 900 px |
| `experience1` | Atmosphere & grounds | 4:3 standard | 1000 × 750 px |
| `experience2` | Local hospitality moment | 4:3 standard | 1000 × 750 px |
| `portrait` | Editorial portrait / highlight | 3:4 portrait | 1200 × 1600 px |

---

## 3. How to Replace Placeholders with Real Photography

### Method A: Update `media-config.js` (Recommended)
1. Upload your real photograph to `/assets/images/your-hotel-photo.jpg`.
2. Open `/media-config.js`.
3. Update the corresponding property path:
   ```javascript
   hero: "./assets/images/your-hotel-photo.jpg",
   ```

### Method B: Direct File Replacement
Replace the SVG file inside `/assets/placeholders/` with an image file of the same name, or update references.

---

## 4. Video Integration
To enable background video in the hero section:
1. Upload your compressed MP4 video to `/assets/video/hero-cinematic.mp4`.
2. Update `/media-config.js`:
   ```javascript
   heroVideo: "./assets/video/hero-cinematic.mp4"
   ```
