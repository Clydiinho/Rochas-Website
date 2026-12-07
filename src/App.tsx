/**
 * Rochas Hotel | Oshakati, Namibia
 * Contemporary Namibian hospitality experience inspired by northern Namibian
 * Aawambo basketry, pottery earth tones, and Ondelela textiles.
 */

import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Menu,
  Phone,
  X,
} from 'lucide-react';
import { HOTEL_CONFIG } from '../hotel-config';
import { HOTEL_MEDIA } from '../media-config';
import {
  MakalaniCornerFrame,
  MakalaniMedallion,
  MakalaniPattern,
  OndelelaBorder,
} from './components/CulturalPatterns';
import { EditorialReveal } from './components/Reveal';
import { LightboxItem, LightboxModal } from './components/LightboxModal';
import { HospitalityShowcase } from './components/HospitalityShowcase';
import { GuestReviewsHero } from './components/GuestReviewsHero';
import { RochasScrollRevealHero } from './components/RochasScrollRevealHero';
import { RochasLiquidGlassFooter } from './components/RochasLiquidGlassFooter';
import { StickyFooterReveal } from './components/StickyFooterReveal';
import { RoomsExperiencePage } from './components/RoomsExperiencePage';
import FinalCtaBanner from './components/ui/final-cta-banner';
import { WordDrum, DrumItem } from './components/ui/word-drum';
import { HOSPITALITY_CHAPTERS } from './data/hospitalityCategories';

const LazyLocationExperience = lazy(() => import('./components/LocationExperience'));
const LazyRestaurantMenuModal = lazy(() => import('./components/RestaurantMenuModal'));

type ServicePreference =
  | 'En-Suite Guest Room'
  | 'Conference & Event Space'
  | 'Dining Reservation';

export default function App() {
  const shouldReduceMotion = useReducedMotion();
  const lastLocationTriggerRef = useRef<HTMLButtonElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);

  const [activePage, setActivePage] = useState<'home' | 'rooms'>(() => {
    if (typeof window !== 'undefined') {
      const h = window.location.hash.replace('#', '').toLowerCase();
      if (h === 'rooms' || h === 'accommodation') return 'rooms';
    }
    return 'home';
  });
  const [heroRevealComplete, setHeroRevealComplete] = useState(false);
  const [heroPastView, setHeroPastView] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [locationExperienceOpen, setLocationExperienceOpen] = useState(false);
  const [restaurantMenuOpen, setRestaurantMenuOpen] = useState(false);

  const showStickyNav = activePage === 'rooms' || (heroRevealComplete && heroPastView);

  const handleRevealStateChange = useCallback((complete: boolean, past: boolean) => {
    setHeroRevealComplete(complete);
    setHeroPastView(past);
  }, []);

  // Unified Lightbox state (handles both hospitality chapters and editorial imagery)
  const [lightboxItems, setLightboxItems] = useState<LightboxItem[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Active SLEEP / EAT / MEET / PLAY chapter index
  const [activeHospitalityIndex, setActiveHospitalityIndex] = useState(0);

  const hospitalityLightboxItems: LightboxItem[] = HOSPITALITY_CHAPTERS.map((chapter) => ({
    src: chapter.image,
    title: `${chapter.heading} · ${chapter.title}`,
    subtitle: chapter.imageCaption,
  }));

  // Booking enquiry form state
  const [bookingForm, setBookingForm] = useState({
    name: '',
    email: '',
    phone: '',
    checkIn: '',
    checkOut: '',
    guests: '2 Guests',
    roomType: 'En-Suite Guest Room' as ServicePreference,
    notes: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [bookingSubmitted, setBookingSubmitted] = useState(false);

  // Escape key closes modals/drawer (LocationExperience manages its own fade-out Escape key)
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        if (lightboxIndex === null) {
          setBookingModalOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [lightboxIndex]);

  // Lock page scroll while full-screen WordDrum menu or Restaurant Menu modal is open
  useEffect(() => {
    if (!mobileMenuOpen && !restaurantMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileMenuOpen, restaurantMenuOpen]);

  // Sync URL hash with Rooms view and SLEEP / EAT / MEET / PLAY chapters
  useEffect(() => {
    if (!window.location.hash) {
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    const syncHashToRoute = () => {
      const hash = window.location.hash.replace('#', '').toLowerCase();
      if (!hash) {
        setActivePage('home');
        return;
      }
      if (hash === 'rooms' || hash === 'accommodation') {
        setActivePage('rooms');
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      setActivePage('home');
      const idx = HOSPITALITY_CHAPTERS.findIndex((ch) =>
        ch.anchorHashes.includes(hash)
      );
      if (idx !== -1) {
        setActiveHospitalityIndex(idx);
      }
    };
    syncHashToRoute();
    window.addEventListener('hashchange', syncHashToRoute);
    return () => window.removeEventListener('hashchange', syncHashToRoute);
  }, []);

  const openRoomsPage = useCallback(() => {
    setMobileMenuOpen(false);
    setActivePage('rooms');
    if (window.location.hash !== '#rooms') {
      window.history.pushState(null, '', '#rooms');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const scrollHomeSection = useCallback(
    (elementId?: string) => {
      const doScroll = () => {
        if (!elementId) {
          window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' });
          return;
        }
        const el = document.getElementById(elementId);
        if (el) {
          el.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' });
        }
      };

      if (activePage !== 'home') {
        setActivePage('home');
        window.history.pushState(
          null,
          '',
          elementId ? `#${elementId}` : window.location.pathname + window.location.search
        );
        window.setTimeout(doScroll, 60);
      } else {
        doScroll();
      }
    },
    [activePage, shouldReduceMotion]
  );

  const navigateToHome = useCallback(() => {
    setMobileMenuOpen(false);
    scrollHomeSection();
  }, [scrollHomeSection]);

  const jumpToHospitalityChapter = (chapterIndex: number) => {
    setMobileMenuOpen(false);
    if (chapterIndex === 0) {
      openRoomsPage();
      return;
    }
    setActiveHospitalityIndex(chapterIndex);
    scrollHomeSection('hospitality');
  };

  const jumpToLocationSection = () => {
    setMobileMenuOpen(false);
    scrollHomeSection('location');
  };

  const menuDrumItems: (DrumItem & { onNavigate: () => void })[] = [
    ...HOSPITALITY_CHAPTERS.map((chapter, idx) => ({
      src: chapter.image,
      alt: chapter.imageAlt,
      title: chapter.heading,
      caption:
        idx === 0
          ? 'En-Suite Rooms · Accommodation Experience'
          : `${chapter.title} · ${chapter.kicker}`,
      actionLabel: idx === 0 ? 'Enter Rooms' : `Open ${chapter.heading}`,
      onNavigate: () => jumpToHospitalityChapter(idx),
    })),
    {
      src: HOTEL_MEDIA.hero,
      alt: 'Rochas Hotel exterior along Main Road in Oshakati, Namibia',
      title: 'CONTACT',
      caption: `${HOTEL_CONFIG.address} · ${HOTEL_CONFIG.phones[0]}`,
      actionLabel: 'Open Contact',
      onNavigate: jumpToLocationSection,
    },
  ];

  const openLocationExperience = (triggerEl?: HTMLButtonElement | null) => {
    if (triggerEl) {
      lastLocationTriggerRef.current = triggerEl;
    }
    setMobileMenuOpen(false);
    setLocationExperienceOpen(true);
  };

  const closeLocationExperience = () => {
    setLocationExperienceOpen(false);
    window.setTimeout(() => {
      lastLocationTriggerRef.current?.focus();
    }, 50);
  };

  const openLightboxCollection = (items: LightboxItem[], startIndex: number) => {
    setLightboxItems(items);
    setLightboxIndex(startIndex);
  };

  const openBookingWithService = (
    service: ServicePreference,
    detailLabel?: string,
    prefillEmail?: string
  ) => {
    const prefilledNote = detailLabel
      ? service === 'Dining Reservation'
        ? `Dining enquiry: Interested in ${detailLabel}.`
        : service === 'En-Suite Guest Room'
          ? `Room enquiry: Interested in ${detailLabel}.`
          : `${service} enquiry: ${detailLabel}.`
      : undefined;

    setBookingForm((prev) => ({
      ...prev,
      roomType: service,
      email: prefillEmail ? prefillEmail : prev.email,
      notes: prefilledNote ?? prev.notes,
    }));
    setFormError(null);
    setBookingSubmitted(false);
    setBookingModalOpen(true);
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingForm.name.trim() || !bookingForm.email.trim() || !bookingForm.phone.trim()) {
      setFormError('Please provide your full name, email address, and telephone number.');
      return;
    }
    if (
      bookingForm.checkIn &&
      bookingForm.checkOut &&
      bookingForm.checkOut < bookingForm.checkIn
    ) {
      setFormError('Check-out date must be on or after your check-in date.');
      return;
    }
    setFormError(null);
    setBookingSubmitted(true);
  };

  const resetBooking = () => {
    setBookingSubmitted(false);
    setFormError(null);
    setBookingForm({
      name: '',
      email: '',
      phone: '',
      checkIn: '',
      checkOut: '',
      guests: '2 Guests',
      roomType: 'En-Suite Guest Room',
      notes: '',
    });
    setBookingModalOpen(false);
  };

  return (
    <>
      <motion.div
        animate={{ opacity: locationExperienceOpen ? 0.08 : 1 }}
        transition={{ duration: shouldReduceMotion ? 0.1 : 0.4, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden={locationExperienceOpen || undefined}
        className="min-h-screen bg-[#EFE6D5] text-[#381E22] relative selection:bg-[#B85335] selection:text-[#EFE6D5] overflow-x-clip font-sans"
      >
        {/* Subtle fixed paper grain overlay */}
        <div className="noise-overlay" aria-hidden="true" />

      {/* STICKY APPLE-STYLE PILL GLASSMORPHISM NAV BAR */}
      <header
        className={`fixed top-4 left-0 w-full z-40 transition-all duration-500 px-4 sm:px-10 flex justify-center ${
          showStickyNav
            ? 'translate-y-0 opacity-100'
            : '-translate-y-10 opacity-0 pointer-events-none'
        }`}
      >
        <div className="max-w-4xl w-full apple-glass-pill rounded-full px-5 sm:px-8 py-3 flex items-center justify-between relative overflow-hidden">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="flex items-center gap-2.5 text-xs font-semibold tracking-[0.2em] uppercase text-[#381E22] hover:text-[#B85335] transition-colors focus:outline-none cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-4 h-4 text-[#B85335]" strokeWidth={1.8} />
            <span className="hidden sm:inline">Menu</span>
          </button>

          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              navigateToHome();
            }}
            className="text-center group flex flex-col items-center"
          >
            <span className="font-serif text-base sm:text-lg tracking-[0.12em] uppercase text-[#381E22] group-hover:text-[#B85335] transition-colors">
              Rochas
            </span>
            <span className="text-[7px] font-semibold tracking-[0.3em] uppercase text-[#381E22]/65">
              Oshakati
            </span>
          </a>

          <button
            onClick={() => openBookingWithService('En-Suite Guest Room')}
            className="bg-[#B85335] text-[#EFE6D5] px-5 py-2 rounded-full text-[11px] font-semibold tracking-[0.18em] uppercase hover:bg-[#381E22] transition-colors shadow-sm cursor-pointer whitespace-nowrap"
          >
            Book Stay
          </button>

          {/* Restrained Ondelela bottom accent thread inside pill */}
          <div className="absolute bottom-0 left-8 right-8">
            <OndelelaBorder variant="subtle" opacity={0.55} />
          </div>
        </div>
      </header>

      {/* Initial hero top nav lives inside RochasScrollRevealHero so it remains hidden during the O-reveal and appears seamlessly once full-screen hero is reached */}

      {/* FULL-SCREEN 3D WORD DRUM NAVIGATION MENU */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Rochas Hotel Navigation Menu"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.08 : 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 bg-[#241C1B] text-[#EFE6D5] overflow-hidden"
          >
            {/* Top Menu Bar (Brand + Interaction Hint + Book Stay + Close) */}
            <div className="pointer-events-none absolute top-0 inset-x-0 z-[110] px-[5vw] pt-[max(3.2vh,1.1rem)] flex items-start justify-between gap-4">
              <div className="pointer-events-auto">
                <OndelelaBorder variant="accent" className="mb-2" />
                <p className="font-serif text-lg sm:text-xl font-medium tracking-[0.16em] uppercase text-[#EFE6D5] leading-none">
                  Rochas Hotel
                </p>
                <p className="text-[10px] font-semibold tracking-[0.26em] uppercase text-[#C48B3B] mt-1">
                  Oshakati · Menu
                </p>
              </div>

              <div className="pointer-events-auto flex items-center gap-3 sm:gap-4">
                <span className="hidden lg:inline text-[12px] tracking-[0.12em] text-[#EFE6D5]/70 mr-1">
                  <span className="[@media(pointer:coarse)]:hidden">Swipe or scroll</span>
                  <span className="hidden [@media(pointer:coarse)]:inline">Swipe</span>
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openBookingWithService('En-Suite Guest Room');
                  }}
                  className="hidden sm:inline-flex items-center px-5 py-2.5 rounded-full border border-[#EFE6D5]/30 bg-[#241C1B]/65 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#EFE6D5] hover:bg-[#B85335] hover:border-[#B85335] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Book Stay
                </button>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-11 h-11 rounded-full bg-[#241C1B]/75 border border-[#EFE6D5]/35 text-[#EFE6D5] hover:bg-[#B85335] hover:border-[#B85335] transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C48B3B]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* 3D Rotating WordDrum Stage */}
            <WordDrum
              items={menuDrumItems}
              spacing={26}
              onSelect={(idx) => menuDrumItems[idx]?.onNavigate()}
            />

            {/* Bottom-Left Verified Contact Strip (Desktop) */}
            <div className="pointer-events-auto hidden md:flex items-center gap-5 absolute bottom-[max(5vh,1.5rem)] left-[5vw] z-[110] text-xs text-[#EFE6D5]/75">
              <a
                href={`tel:${HOTEL_CONFIG.phones[0].replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 hover:text-[#C48B3B] transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#B85335]" />
                <span>{HOTEL_CONFIG.phones[0]}</span>
              </a>
              <span className="text-[#EFE6D5]/30" aria-hidden="true">
                ·
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#9E3B4B]" />
                <span>Main Road, Evululuko</span>
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {activePage === 'rooms' ? (
        <motion.main
          key="rooms-experience"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: shouldReduceMotion ? 0.08 : 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          <RoomsExperiencePage
            onBookRoom={(roomName) =>
              openBookingWithService('En-Suite Guest Room', roomName)
            }
            onOpenLightbox={openLightboxCollection}
          />
        </motion.main>
      ) : (
        <motion.div
          key="home-experience"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: shouldReduceMotion ? 0.08 : 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* SECTION 01 · SCROLL-DRIVEN ROCHAS BRAND REVEAL & FULL-VIEWPORT HERO */}
            <RochasScrollRevealHero
              shouldReduceMotion={shouldReduceMotion}
              onRevealStateChange={handleRevealStateChange}
              onOpenLocationExperience={openLocationExperience}
        heroHeader={
          <header className="absolute top-0 left-0 w-full z-30 px-6 sm:px-12 py-7">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="flex items-center gap-3 px-4 py-2 rounded-full bg-[#EFE6D5]/80 backdrop-blur-sm border border-[#381E22]/15 text-xs font-semibold tracking-[0.2em] uppercase text-[#381E22] hover:text-[#B85335] transition-colors focus:outline-none cursor-pointer"
                aria-label="Open navigation menu"
              >
                <Menu className="w-4 h-4 text-[#B85335]" strokeWidth={1.8} />
                <span className="hidden sm:inline">Menu</span>
              </button>

              <a
                href="#"
                className="text-center px-5 py-2 rounded-full bg-[#EFE6D5]/80 backdrop-blur-sm border border-[#381E22]/10 flex flex-col items-center"
              >
                <span className="font-serif text-lg tracking-[0.12em] uppercase text-[#381E22]">
                  Rochas
                </span>
                <span className="text-[7.5px] font-semibold tracking-[0.32em] uppercase text-[#381E22]/70">
                  Oshakati
                </span>
              </a>

              <button
                onClick={() => openBookingWithService('En-Suite Guest Room')}
                className="bg-[#381E22] text-[#EFE6D5] px-5 py-2.5 rounded-full text-[11px] font-semibold tracking-[0.18em] uppercase hover:bg-[#B85335] transition-colors shadow-sm cursor-pointer whitespace-nowrap"
              >
                Book Stay
              </button>
            </div>
          </header>
        }
      />

      <div ref={curtainRef} className="rochas-curtain-over">
      {/* SECTION 02 · STATEMENT */}
      <section
        id="statement"
        className="min-h-[92dvh] w-full flex flex-col items-center justify-center px-6 py-28 relative bg-[#EFE6D5] border-b border-[#381E22]/14 overflow-hidden"
      >
        <MakalaniPattern
          color="#381E22"
          secondaryColor="#B85335"
          opacity={0.045}
          scale={1.35}
        />

        <EditorialReveal className="max-w-5xl mx-auto text-center space-y-10 relative z-10">
          <span className="inline-block text-[11px] font-semibold tracking-[0.24em] uppercase text-[#B85335]">
            Welcome To Rochas
          </span>

          <h1 className="font-serif font-medium uppercase leading-[1.08] text-[clamp(32px,5.2vw,88px)] text-[#381E22] tracking-tight text-balance">
            A PLACE{' '}
            <span className="inline-block align-middle w-[0.86em] h-[0.86em] rounded-full overflow-hidden mx-1.5 border-2 border-[#B85335] ring-2 ring-[#C48B3B]/40 ring-offset-2 ring-offset-[#EFE6D5] shadow-md">
              <img
                src={HOTEL_MEDIA.pool}
                alt="Rochas Hotel swimming pool"
                className="w-full h-full object-cover"
              />
            </span>{' '}
            TO FEEL
            <br />
            AT HOME{' '}
            <span className="inline-block align-middle w-[0.86em] h-[0.86em] rounded-full overflow-hidden mx-1.5 border-2 border-[#9E3B4B] ring-2 ring-[#C48B3B]/40 ring-offset-2 ring-offset-[#EFE6D5] shadow-md">
              <img
                src={HOTEL_MEDIA.restaurant}
                alt="Rochas Hotel restaurant and dining"
                className="w-full h-full object-cover"
              />
            </span>{' '}
            AWAY
            <br />
            FROM HOME
          </h1>

          <div className="pt-4 flex flex-col items-center gap-4">
            <MakalaniMedallion size={84} label="RH" />
            <p className="max-w-lg text-sm text-[#381E22]/75 leading-relaxed">
              {HOTEL_CONFIG.positioning}
            </p>
          </div>
        </EditorialReveal>
      </section>

      {/* SECTION 03 · DISCOVER ROCHAS */}
      <section
        id="discover"
        className="py-28 px-6 bg-[#E5D7BF] border-b border-[#381E22]/14 relative overflow-hidden"
      >
        <div className="max-w-7xl mx-auto">
          <div className="mb-6">
            <OndelelaBorder variant="accent" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
            <EditorialReveal className="lg:col-span-5 flex flex-col justify-between gap-6">
              <div className="space-y-6">
                <h2 className="font-serif text-4xl sm:text-5xl font-medium uppercase leading-[0.96] text-[#381E22] text-balance">
                  More Than A Place To Stay.
                </h2>
                <p className="text-sm sm:text-base text-[#381E22]/82 font-light leading-relaxed max-w-[60ch]">
                  Positioned along the Main Road in the Evululuko area of Oshakati, Rochas Hotel welcomes travellers, business visitors, and guests from across northern Namibia. Built around relaxed spaces, practical comfort, and warm Oshiwambo hospitality, the property brings accommodation, dining, and leisure together under one roof.
                </p>
              </div>

              <div className="pt-4 border-t border-[#381E22]/15 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 text-xs tracking-[0.16em] uppercase font-semibold text-[#381E22]">
                  <MapPin className="w-4 h-4 text-[#B85335]" />
                  <span>Oshakati · Oshana Region</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => openLocationExperience(e.currentTarget)}
                  className="text-xs font-semibold tracking-[0.18em] uppercase text-[#9E3B4B] hover:text-[#381E22] transition-colors inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85335]"
                >
                  <span>Directions</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </EditorialReveal>

            <EditorialReveal delay={0.12} className="lg:col-span-7 relative">
              <div className="relative w-full max-w-xl mx-auto lg:max-w-none lg:absolute lg:inset-0">
                {/* Woven geometric offset frame behind portrait */}
                <div
                  className="hidden sm:block absolute -top-4 -right-4 w-full h-full border border-[#B85335]/45 pointer-events-none"
                  aria-hidden="true"
                />
                <div
                  className="relative aspect-[4/3] lg:aspect-auto lg:h-full overflow-hidden shadow-xl border-4 border-[#EFE6D5] cursor-pointer"
                  onClick={() =>
                    openLightboxCollection(
                      [
                        {
                          src: HOTEL_MEDIA.portrait,
                          title: 'Rochas Hotel, Oshakati',
                          subtitle: 'Evululuko area, Oshana Region, Namibia.',
                        },
                      ],
                      0
                    )
                  }
                >
                  <img
                    src={HOTEL_MEDIA.portrait}
                    alt="Rochas Hotel hospitality atmosphere in Oshakati"
                    className="w-full h-full object-cover"
                  />
                  <MakalaniCornerFrame color="#EFE6D5" accentColor="#C48B3B" />
                </div>

                <div className="mt-4 sm:mt-0 sm:absolute sm:bottom-5 sm:left-5 lg:-left-6 z-10 sm:max-w-xs rounded-2xl p-5 bg-[#EFE6D5]/72 backdrop-blur-xl saturate-150 border border-white/55 shadow-[0_18px_40px_rgba(36,28,27,0.22),inset_0_1px_0_rgba(255,255,255,0.65)]">
                  <OndelelaBorder variant="subtle" className="mb-3" />
                  <p className="font-serif text-lg text-[#381E22] leading-snug">
                    Hospitality rooted in the rhythm of northern Namibia.
                  </p>
                </div>
              </div>
            </EditorialReveal>
          </div>
        </div>
      </section>

      {/* SECTION 04 · IMMERSIVE HOSPITALITY EXPERIENCE (SLEEP · EAT · MEET · PLAY) */}
      <HospitalityShowcase
        activeIndex={activeHospitalityIndex}
        onSelectIndex={setActiveHospitalityIndex}
        onBookService={(service) => openBookingWithService(service)}
        onOpenRestaurantMenu={() => setRestaurantMenuOpen(true)}
        onOpenLightbox={(index) => openLightboxCollection(hospitalityLightboxItems, index)}
        onOpenRoomsPage={openRoomsPage}
      />

      {/* SECTION 05 · GUEST REVIEWS & TESTIMONIALS HERO */}
      <GuestReviewsHero />

      {/* SECTION 09 · BOOKING CALL-TO-ACTION BANNER */}
      <section className="py-20 sm:py-24 px-6 bg-[#EFE6D5] relative overflow-hidden">
        <MakalaniPattern
          color="#381E22"
          secondaryColor="#C48B3B"
          opacity={0.04}
          scale={1.4}
        />

        <div className="max-w-7xl mx-auto relative z-10">
          <FinalCtaBanner
            as="div"
            eyebrow="Oshakati, Northern Namibia"
            heading="Ready To Visit Oshakati?"
            body="Send your preferred check-in dates, guest count, or conference requirements and our team will reply with availability."
            primaryLabel="Book Stay"
            onPrimaryClick={() => openBookingWithService('En-Suite Guest Room')}
            secondaryLabel={`Call ${HOTEL_CONFIG.phones[0]}`}
            secondaryHref={`tel:${HOTEL_CONFIG.phones[0].replace(/\s+/g, '')}`}
            gradientColors={['#C48B3B', '#B85335', '#9E3B4B', '#241C1B']}
            lightColor="#F6F0E4"
          />
        </div>
      </section>

      </div>

      {/* FINAL SECTION · STICKY PARALLAX CURTAIN REVEAL FOOTER */}
      <StickyFooterReveal
        curtainRef={curtainRef}
        shouldReduceMotion={shouldReduceMotion}
      >
        <RochasLiquidGlassFooter
          shouldReduceMotion={shouldReduceMotion}
          onNavigateHome={navigateToHome}
          onOpenRoomsPage={openRoomsPage}
          onOpenRestaurantMenu={() => setRestaurantMenuOpen(true)}
          onJumpToChapter={jumpToHospitalityChapter}
          onJumpToSection={scrollHomeSection}
          onOpenLocationExperience={openLocationExperience}
          onOpenBookingWithEmail={(email) =>
            openBookingWithService('En-Suite Guest Room', undefined, email)
          }
        />
      </StickyFooterReveal>
      <div
        id="location"
        className="h-px w-full pointer-events-none"
        aria-hidden="true"
      />
        </motion.div>
      )}

      {/* INTERACTIVE BOOKING ENQUIRY MODAL */}
      {bookingModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Reservation Enquiry"
          className="fixed inset-0 z-50 bg-[#241C1B]/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={resetBooking}
        >
          <div
            className="bg-[#EFE6D5] w-full max-w-2xl p-6 sm:p-8 shadow-2xl border border-[#381E22]/20 relative max-h-[90dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <OndelelaBorder variant="subtle" className="mb-5" />
            <button
              onClick={resetBooking}
              className="absolute top-6 right-6 p-2 text-[#381E22] hover:text-[#B85335] cursor-pointer"
              aria-label="Close booking enquiry modal"
            >
              <X className="w-6 h-6" />
            </button>

            {!bookingSubmitted ? (
              <div>
                <span className="text-[10.5px] font-semibold tracking-[0.24em] uppercase text-[#B85335] block mb-1">
                  Stay & Event Enquiry
                </span>
                <h3 className="font-serif text-3xl font-medium text-[#381E22] mb-2">
                  Enquire With Rochas Hotel
                </h3>
                <p className="text-xs text-[#381E22]/75 mb-6 leading-relaxed">
                  Share your preferred dates and details below. Submitting this form sends an enquiry to our reservations team, who will respond to confirm availability.
                </p>

                {formError && (
                  <div
                    role="alert"
                    className="mb-4 p-3 bg-[#9E3B4B]/12 border border-[#9E3B4B]/40 text-xs text-[#381E22] font-medium"
                  >
                    {formError}
                  </div>
                )}

                <form onSubmit={handleBookingSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="enquiry-name"
                        className="block text-[11px] uppercase tracking-[0.15em] font-semibold text-[#381E22] mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="enquiry-name"
                        type="text"
                        required
                        value={bookingForm.name}
                        onChange={(e) =>
                          setBookingForm({ ...bookingForm, name: e.target.value })
                        }
                        placeholder="e.g. Selma Nangolo"
                        className="w-full bg-[#E5D7BF] border border-[#381E22]/25 p-3 text-sm text-[#381E22] placeholder:text-[#381E22]/55 focus:outline-none focus:border-[#B85335]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="enquiry-email"
                        className="block text-[11px] uppercase tracking-[0.15em] font-semibold text-[#381E22] mb-1.5"
                      >
                        Email Address *
                      </label>
                      <input
                        id="enquiry-email"
                        type="email"
                        required
                        value={bookingForm.email}
                        onChange={(e) =>
                          setBookingForm({ ...bookingForm, email: e.target.value })
                        }
                        placeholder="e.g. selma@example.com"
                        className="w-full bg-[#E5D7BF] border border-[#381E22]/25 p-3 text-sm text-[#381E22] placeholder:text-[#381E22]/55 focus:outline-none focus:border-[#B85335]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="enquiry-phone"
                        className="block text-[11px] uppercase tracking-[0.15em] font-semibold text-[#381E22] mb-1.5"
                      >
                        Telephone *
                      </label>
                      <input
                        id="enquiry-phone"
                        type="tel"
                        required
                        value={bookingForm.phone}
                        onChange={(e) =>
                          setBookingForm({ ...bookingForm, phone: e.target.value })
                        }
                        placeholder="+264 81 000 0000"
                        className="w-full bg-[#E5D7BF] border border-[#381E22]/25 p-3 text-sm text-[#381E22] placeholder:text-[#381E22]/55 focus:outline-none focus:border-[#B85335]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="enquiry-service"
                        className="block text-[11px] uppercase tracking-[0.15em] font-semibold text-[#381E22] mb-1.5"
                      >
                        Service Preference
                      </label>
                      <select
                        id="enquiry-service"
                        value={bookingForm.roomType}
                        onChange={(e) =>
                          setBookingForm({
                            ...bookingForm,
                            roomType: e.target.value as ServicePreference,
                          })
                        }
                        className="w-full bg-[#E5D7BF] border border-[#381E22]/25 p-3 text-sm text-[#381E22] focus:outline-none focus:border-[#B85335]"
                      >
                        <option value="En-Suite Guest Room">En-Suite Guest Room</option>
                        <option value="Conference & Event Space">
                          Conference & Event Space (up to 100)
                        </option>
                        <option value="Dining Reservation">
                          Dining & Restaurant Enquiry
                        </option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label
                        htmlFor="enquiry-checkin"
                        className="block text-[11px] uppercase tracking-[0.15em] font-semibold text-[#381E22] mb-1.5"
                      >
                        Check-In Date
                      </label>
                      <input
                        id="enquiry-checkin"
                        type="date"
                        value={bookingForm.checkIn}
                        onChange={(e) =>
                          setBookingForm({ ...bookingForm, checkIn: e.target.value })
                        }
                        className="w-full bg-[#E5D7BF] border border-[#381E22]/25 p-3 text-sm text-[#381E22] focus:outline-none focus:border-[#B85335]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="enquiry-checkout"
                        className="block text-[11px] uppercase tracking-[0.15em] font-semibold text-[#381E22] mb-1.5"
                      >
                        Check-Out Date
                      </label>
                      <input
                        id="enquiry-checkout"
                        type="date"
                        value={bookingForm.checkOut}
                        onChange={(e) =>
                          setBookingForm({ ...bookingForm, checkOut: e.target.value })
                        }
                        className="w-full bg-[#E5D7BF] border border-[#381E22]/25 p-3 text-sm text-[#381E22] focus:outline-none focus:border-[#B85335]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="enquiry-guests"
                        className="block text-[11px] uppercase tracking-[0.15em] font-semibold text-[#381E22] mb-1.5"
                      >
                        Guests
                      </label>
                      <select
                        id="enquiry-guests"
                        value={bookingForm.guests}
                        onChange={(e) =>
                          setBookingForm({ ...bookingForm, guests: e.target.value })
                        }
                        className="w-full bg-[#E5D7BF] border border-[#381E22]/25 p-3 text-sm text-[#381E22] focus:outline-none focus:border-[#B85335]"
                      >
                        <option value="1 Guest">1 Guest</option>
                        <option value="2 Guests">2 Guests</option>
                        <option value="3 Guests">3 Guests</option>
                        <option value="4+ Guests">4+ Guests</option>
                        <option value="Group / Delegation">
                          Group / Delegation (up to 100)
                        </option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-notes"
                      className="block text-[11px] uppercase tracking-[0.15em] font-semibold text-[#381E22] mb-1.5"
                    >
                      Additional Message
                    </label>
                    <textarea
                      id="enquiry-notes"
                      rows={3}
                      value={bookingForm.notes}
                      onChange={(e) =>
                        setBookingForm({ ...bookingForm, notes: e.target.value })
                      }
                      placeholder="Share arrival time, room preferences, or conference notes..."
                      className="w-full bg-[#E5D7BF] border border-[#381E22]/25 p-3 text-sm text-[#381E22] placeholder:text-[#381E22]/55 focus:outline-none focus:border-[#B85335]"
                    />
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-[11px] text-[#381E22]/70">
                      Direct reception: {HOTEL_CONFIG.phones[0]}
                    </p>
                    <button
                      type="submit"
                      className="bg-[#B85335] text-[#EFE6D5] px-8 py-3.5 text-xs font-semibold tracking-[0.2em] uppercase rounded-full hover:bg-[#381E22] transition-colors shadow-md cursor-pointer"
                    >
                      Submit Enquiry
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="py-10 text-center space-y-6">
                <div className="w-16 h-16 mx-auto bg-[#B85335] text-[#EFE6D5] rounded-full flex items-center justify-center shadow-lg">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-serif text-3xl font-medium text-[#381E22]">
                    Enquiry Logged For Review
                  </h3>
                  <p className="text-sm text-[#381E22]/80 max-w-md mx-auto leading-relaxed">
                    Thank you, <span className="font-semibold">{bookingForm.name}</span>. Your enquiry for{' '}
                    <span className="font-semibold">{bookingForm.roomType}</span> ({bookingForm.guests}) has been prepared. Availability is not yet confirmed until our reservations desk replies via{' '}
                    <span className="font-semibold">{bookingForm.email}</span> or{' '}
                    <span className="font-semibold">{bookingForm.phone}</span>.
                  </p>
                </div>

                <div className="bg-[#E5D7BF]/80 border border-[#381E22]/15 p-4 max-w-md mx-auto text-left text-xs space-y-1.5 text-[#381E22]/85">
                  <p>
                    <span className="font-semibold">Service:</span> {bookingForm.roomType}
                  </p>
                  {bookingForm.checkIn && (
                    <p>
                      <span className="font-semibold">Check-In:</span> {bookingForm.checkIn}
                    </p>
                  )}
                  {bookingForm.checkOut && (
                    <p>
                      <span className="font-semibold">Check-Out:</span> {bookingForm.checkOut}
                    </p>
                  )}
                  <p>
                    <span className="font-semibold">Direct Desk:</span> {HOTEL_CONFIG.phones[0]}
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    onClick={resetBooking}
                    className="bg-[#381E22] text-[#EFE6D5] px-8 py-3.5 text-xs font-semibold tracking-[0.2em] uppercase rounded-full hover:bg-[#B85335] transition-colors shadow-md cursor-pointer"
                  >
                    Return to Website
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* UNIFIED TOUCH-SWIPE LIGHTBOX MODAL */}
      <LightboxModal
        items={lightboxItems}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={(idx) => setLightboxIndex(idx)}
      />
    </motion.div>

    {/* LAZY-LOADED FULL-SCREEN CINEMATIC LOCATION EXPERIENCE */}
    {locationExperienceOpen && (
      <Suspense
        fallback={
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Loading Rochas Hotel Location Experience"
            className="fixed inset-0 z-50 bg-[#161213] text-[#EFE6D5] flex items-center justify-center px-6"
          >
            <div className="text-center space-y-3">
              <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#C48B3B]">
                Rochas Hotel
              </p>
              <p className="font-serif text-2xl text-[#EFE6D5]">
                Preparing Oshakati View
              </p>
            </div>
          </div>
        }
      >
        <LazyLocationExperience onClose={closeLocationExperience} />
      </Suspense>
    )}

    {/* LAZY-LOADED FULL-SCREEN INTERACTIVE RESTAURANT MENU */}
    <AnimatePresence>
      {restaurantMenuOpen && (
        <Suspense
          fallback={
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Loading Rochas Hotel Restaurant Menu"
              className="fixed inset-0 z-50 bg-[#EFE6D5] text-[#381E22] flex items-center justify-center px-6"
            >
              <div className="text-center space-y-3">
                <p className="text-[11px] font-semibold tracking-[0.24em] uppercase text-[#B85335]">
                  Rochas Restaurant &amp; Bar
                </p>
                <p className="font-serif text-2xl text-[#381E22]">
                  Opening Kitchen Menu
                </p>
              </div>
            </div>
          }
        >
          <LazyRestaurantMenuModal
            onClose={() => setRestaurantMenuOpen(false)}
            onReserveDining={(dishTitle) => {
              setRestaurantMenuOpen(false);
              openBookingWithService('Dining Reservation', dishTitle);
            }}
          />
        </Suspense>
      )}
    </AnimatePresence>
    </>
  );
}
