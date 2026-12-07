import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, ListFilter, Star, UtensilsCrossed, X } from 'lucide-react';
import {
  DishOrbitCarousel,
  type Dish,
  type DishCategory,
} from './ui/dish-orbit-carousel';
import { OndelelaBorder } from './CulturalPatterns';
import {
  RESTAURANT_MENU_BACKDROP,
  ROCHAS_MENU_DISHES,
  ROCHAS_MENU_SECTIONS,
} from '../data/restaurantMenu';
import { HOTEL_CONFIG } from '../../hotel-config';

export interface RestaurantMenuModalProps {
  onClose: () => void;
  onReserveDining: (dishTitle?: string) => void;
}

const DEFAULT_EXPANDED: Record<DishCategory, boolean> = {
  breakfast: true,
  lunch: true,
  dinner: true,
  dessert: true,
};

export default function RestaurantMenuModal({
  onClose,
  onReserveDining,
}: RestaurantMenuModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const [scrollerEl, setScrollerEl] = useState<HTMLDivElement | null>(null);
  const [activeDishIndex, setActiveDishIndex] = useState<number>(0);
  const [expandedSections, setExpandedSections] =
    useState<Record<DishCategory, boolean>>(DEFAULT_EXPANDED);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const dishesByCategory = useMemo(() => {
    const grouped: Record<DishCategory, Array<{ dish: Dish; index: number }>> = {
      breakfast: [],
      lunch: [],
      dinner: [],
      dessert: [],
    };
    ROCHAS_MENU_DISHES.forEach((dish, index) => {
      const cat: DishCategory = dish.category ?? 'dinner';
      grouped[cat].push({ dish, index });
    });
    return grouped;
  }, []);

  const activeDish = ROCHAS_MENU_DISHES[activeDishIndex] ?? ROCHAS_MENU_DISHES[0];
  const activeCategory: DishCategory = activeDish?.category ?? 'breakfast';

  // Escape closes mobile drawer first if open, otherwise closes Restaurant Menu modal
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [mobileMenuOpen, onClose]);

  const handleSelectDish = useCallback((dishIndex: number) => {
    setActiveDishIndex(dishIndex);
    const chosen = ROCHAS_MENU_DISHES[dishIndex];
    if (chosen?.category) {
      const chosenCategory = chosen.category;
      setExpandedSections((prev) =>
        prev[chosenCategory] ? prev : { ...prev, [chosenCategory]: true }
      );
    }
    setMobileMenuOpen(false);
  }, []);

  const handleCarouselChange = useCallback((nextIndex: number) => {
    setActiveDishIndex(nextIndex);
    const chosen = ROCHAS_MENU_DISHES[nextIndex];
    if (chosen?.category) {
      const chosenCategory = chosen.category;
      setExpandedSections((prev) =>
        prev[chosenCategory] ? prev : { ...prev, [chosenCategory]: true }
      );
    }
  }, []);

  const toggleSection = useCallback((sectionId: DishCategory) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  }, []);

  const handleOrder = useCallback(
    (dish: Dish) => {
      onReserveDining(`${dish.title} ${dish.subtitle}`);
    },
    [onReserveDining]
  );

  const renderMenuListContent = (isDrawer: boolean) => (
    <div className="flex flex-col h-full min-h-0">
      {/* Sidebar Header */}
      <div className="px-5 pt-7 pb-4 border-b border-[#381E22]/12 flex items-start justify-between gap-3 shrink-0">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.22em] uppercase text-[#B85335]">
            Rochas Restaurant &amp; Bar
          </p>
          <h2 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-[#381E22]">
            Full Menu
          </h2>
          <p className="mt-1 text-xs text-[#381E22]/70 leading-relaxed">
            Expand a course and select any dish to view it on stage.
          </p>
        </div>

        {isDrawer ? (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu list"
            className="w-9 h-9 rounded-full flex items-center justify-center bg-[#381E22]/8 text-[#381E22] hover:bg-[#B85335] hover:text-[#EFE6D5] transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        ) : null}
      </div>

      {/* Expandable Course Sections */}
      <nav
        aria-label="Restaurant Menu Courses"
        className="flex-1 overflow-y-auto overscroll-contain px-3.5 py-4 space-y-2.5"
      >
        {ROCHAS_MENU_SECTIONS.map((section) => {
          const items = dishesByCategory[section.id] ?? [];
          const isExpanded = expandedSections[section.id];
          const sectionHasActive = activeCategory === section.id;

          return (
            <div
              key={section.id}
              className={`rounded-2xl border transition-colors ${
                sectionHasActive
                  ? 'border-[#B85335]/30 bg-[#E6DAC4]/70'
                  : 'border-[#381E22]/10 bg-[#EFE6D5]/65'
              }`}
            >
              <button
                type="button"
                aria-expanded={isExpanded}
                aria-controls={`menu-section-${section.id}`}
                onClick={() => toggleSection(section.id)}
                className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-left rounded-2xl hover:bg-[#381E22]/5 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`text-[10px] font-bold tracking-[0.16em] px-2 py-0.5 rounded-full ${
                      sectionHasActive
                        ? 'bg-[#B85335] text-[#EFE6D5]'
                        : 'bg-[#381E22]/10 text-[#381E22]/75'
                    }`}
                  >
                    {section.code}
                  </span>
                  <div className="min-w-0">
                    <span className="block font-serif text-[16px] font-semibold leading-tight text-[#381E22]">
                      {section.title}
                    </span>
                    <span className="block text-[10.5px] tracking-[0.08em] uppercase text-[#381E22]/60 mt-0.5">
                      {section.subtitle} · {items.length}{' '}
                      {items.length === 1 ? 'dish' : 'dishes'}
                    </span>
                  </div>
                </div>

                <ChevronDown
                  className={`w-4 h-4 text-[#381E22]/70 shrink-0 transition-transform duration-200 ${
                    isExpanded ? 'rotate-180 text-[#B85335]' : ''
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isExpanded ? (
                  <motion.div
                    id={`menu-section-${section.id}`}
                    initial={shouldReduceMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={{
                      duration: shouldReduceMotion ? 0.05 : 0.22,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="overflow-hidden"
                  >
                    <ul className="px-2 pb-2.5 pt-0.5 space-y-1.5">
                      {items.map(({ dish, index }) => {
                        const isSelected = index === activeDishIndex;
                        const fullName = `${dish.title} ${dish.subtitle}`;
                        return (
                          <li key={dish.id ?? index}>
                            <button
                              type="button"
                              aria-current={isSelected ? 'true' : undefined}
                              onClick={() => handleSelectDish(index)}
                              className={`w-full p-2.5 rounded-xl flex items-center gap-3 text-left transition-all cursor-pointer border ${
                                isSelected
                                  ? 'bg-[#EFE6D5] border-[#B85335]/55 shadow-sm'
                                  : 'bg-transparent border-transparent hover:bg-[#EFE6D5]/75 hover:border-[#381E22]/10'
                              }`}
                            >
                              <span
                                aria-hidden="true"
                                className={`w-1 self-stretch rounded-full shrink-0 transition-colors ${
                                  isSelected ? 'bg-[#B85335]' : 'bg-transparent'
                                }`}
                              />

                              <div className="w-11 h-11 rounded-full overflow-hidden shrink-0 bg-[#E5D7BF] flex items-center justify-center">
                                <img
                                  src={dish.image}
                                  alt=""
                                  width={44}
                                  height={44}
                                  className="w-full h-full object-contain"
                                  style={
                                    dish.circularCrop
                                      ? {
                                          clipPath: 'circle(35.8% at 50% 50%)',
                                          transform: 'scale(1.3)',
                                        }
                                      : undefined
                                  }
                                />
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span
                                    className={`text-[13.5px] font-semibold truncate ${
                                      isSelected ? 'text-[#381E22]' : 'text-[#381E22]/90'
                                    }`}
                                  >
                                    {fullName}
                                  </span>
                                  <span className="inline-flex items-center gap-0.5 text-[10.5px] font-semibold text-[#381E22]/70 shrink-0">
                                    <Star className="w-2.5 h-2.5 fill-[#B85335] text-[#B85335]" />
                                    {dish.rating.toFixed(1)}
                                  </span>
                                </div>

                                <p className="mt-0.5 text-[11px] text-[#381E22]/65 truncate">
                                  {dish.ingredients?.slice(0, 3).join(' · ') || dish.chef}
                                </p>
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="px-5 py-4 border-t border-[#381E22]/12 bg-[#E8DEC8]/75 shrink-0 space-y-2.5">
        <button
          type="button"
          onClick={() => handleOrder(activeDish)}
          className="w-full py-2.5 px-4 rounded-full bg-[#B85335] hover:bg-[#381E22] text-[#EFE6D5] text-xs font-semibold tracking-[0.12em] uppercase flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <UtensilsCrossed className="w-3.5 h-3.5" />
          <span>Enquire Table · {activeDish.title}</span>
        </button>
        <p className="text-[10.5px] leading-snug text-[#381E22]/65 text-center">
          {HOTEL_CONFIG.notices.diningNote}
        </p>
      </div>
    </div>
  );

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Rochas Hotel Restaurant Menu"
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
      transition={{ duration: shouldReduceMotion ? 0.08 : 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 bg-[#EFE6D5] text-[#381E22] flex flex-col lg:flex-row overflow-hidden"
    >
      {/* Fixed Ondelela accent seam along the top of the viewport */}
      <div className="fixed top-0 inset-x-0 z-50 pointer-events-none">
        <OndelelaBorder variant="band" opacity={0.92} />
      </div>

      {/* Desktop Left Menu List Sidebar */}
      <aside
        aria-label="Restaurant Menu List"
        className="hidden lg:flex lg:w-[325px] xl:w-[365px] shrink-0 h-full flex-col bg-[#EFE6D5]/96 border-r border-[#381E22]/14 relative z-20"
      >
        {renderMenuListContent(false)}
      </aside>

      {/* Mobile Floating Menu List Trigger Pill */}
      <div className="fixed top-4 left-4 z-40 lg:hidden flex items-center gap-2">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#EFE6D5]/90 backdrop-blur-md border border-[#381E22]/18 shadow-sm text-xs font-semibold tracking-[0.08em] uppercase text-[#381E22] hover:bg-[#B85335] hover:text-[#EFE6D5] transition-colors cursor-pointer"
        >
          <ListFilter className="w-3.5 h-3.5 text-[#B85335]" />
          <span>Full Menu</span>
          <span className="text-[10px] opacity-65">({activeCategory})</span>
        </button>
      </div>

      {/* Mobile Slide-Over Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#381E22]/45 backdrop-blur-xs"
            />
            <motion.aside
              aria-label="Restaurant Menu List"
              initial={shouldReduceMotion ? { opacity: 1 } : { x: '-100%' }}
              animate={{ x: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { x: '-100%' }}
              transition={{
                duration: shouldReduceMotion ? 0.08 : 0.28,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative z-10 w-[86vw] max-w-[360px] h-full bg-[#EFE6D5] border-r border-[#381E22]/15 shadow-2xl flex flex-col"
            >
              {renderMenuListContent(true)}
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>

      {/* Middle / Right Interactive Dish Orbit Stage */}
      <div
        ref={setScrollerEl}
        className="flex-1 min-w-0 h-full overflow-y-auto overscroll-contain relative"
      >
        {scrollerEl ? (
          <DishOrbitCarousel
            dishes={ROCHAS_MENU_DISHES}
            activeIndex={activeDishIndex}
            onChange={handleCarouselChange}
            backdrop={RESTAURANT_MENU_BACKDROP}
            height="100dvh"
            loop
            scroller={scrollerEl}
            orderLabel="Order / Enquire"
            onOrder={handleOrder}
            onClose={onClose}
          />
        ) : null}
      </div>
    </motion.div>
  );
}
