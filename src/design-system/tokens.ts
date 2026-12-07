/**
 * Rochas Hotel Design System Tokens
 * Grounded in 75% contemporary international hospitality and 25% northern Namibian
 * (Aawambo Makalani basketry, pottery clay, and Ondelela textile) visual heritage.
 */

export const ROCHAS_TOKENS = {
  colors: {
    // Primary Natural Canvases
    canvas: '#EFE6D5',         // Warm Oshana Ivory
    canvasSand: '#E5D7BF',     // Makalani Palm Sand
    canvasWarm: '#F6F0E4',     // Sunlit Cotton

    // Deep Ink & Dark Earth Surfaces
    ink: '#381E22',            // Roasted Clay / Deep Plum-Earth
    inkMuted: 'rgba(56, 30, 34, 0.76)',
    charcoalEarth: '#241C1B',  // Charcoal Earth (Dining, Gallery, Footer)
    charcoalSoft: '#2E2321',

    // Cultural & Earth Accents
    terracotta: '#B85335',     // Fired Oshiwambo Pottery Terracotta
    terracottaHover: '#9E4227',
    ondelelaRose: '#9E3B4B',   // Traditional Aawambo Ondelela Striped Cloth Rose
    ochre: '#C48B3B',          // Sun-dried Makalani Palm Ochre
    hairline: 'rgba(56, 30, 34, 0.16)',
    hairlineLight: 'rgba(239, 230, 213, 0.16)',
  },

  typography: {
    display: "'Bodoni Moda', serif",
    body: "'Inter', sans-serif",
  },

  radii: {
    editorial: '0px',
    soft: '2px',
    pill: '9999px',
  },

  zIndex: {
    base: 10,
    stickyNav: 40,
    drawerBackdrop: 45,
    drawer: 48,
    modalBackdrop: 50,
    modal: 55,
    noise: 60,
  },
} as const;
