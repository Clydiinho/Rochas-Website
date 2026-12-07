import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';

export type DrumItem = {
  src: string;
  alt: string;
  title: string;
  caption?: string;
  actionLabel?: string;
};

type Props = {
  items: DrumItem[];
  /** How far apart the titles sit round the drum, in degrees. */
  spacing?: number;
  initialIndex?: number;
  className?: string;
  onSelect?: (index: number, item: DrumItem) => void;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const mod = (v: number, m: number) => ((v % m) + m) % m;

/**
 * Interactive 3D cylindrical WordDrum navigation stage.
 * Titles rotate along a horizontal cylinder framed between two hairlines while
 * full-bleed background photography shrinks/grows in sync via wheel, drag, swipe, or keys.
 */
export function WordDrum({
  items,
  spacing = 26,
  initialIndex = 0,
  className = '',
  onSelect,
}: Props) {
  const host = useRef<HTMLElement>(null);
  const drum = useRef<HTMLDivElement>(null);
  const layerEls = useRef<(HTMLImageElement | null)[]>([]);

  const list = useRef(items);
  useEffect(() => {
    list.current = items;
  });

  const settings = useRef({ spacing });
  useEffect(() => {
    settings.current = { spacing };
  });

  const selectCb = useRef(onSelect);
  selectCb.current = onSelect;

  const safeInitial = items.length > 0 ? mod(initialIndex, items.length) : 0;
  const [active, setActive] = useState(safeInitial);
  const [dir, setDir] = useState(1);

  const nav = useRef<{ step: (d: number) => void; to: (i: number) => void }>({
    step: () => {},
    to: () => {},
  });

  const n = items.length;

  useEffect(() => {
    const el = host.current;
    const box = drum.current;
    if (!el || !box || n === 0) return;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    let pos = safeInitial;
    let target = safeInitial;
    let shown = safeInitial;
    let moving = 0;
    let raf = 0;
    let fs = 16;
    let then = performance.now();
    let onScreen = true;
    let running = false;
    let held = false;

    const wake = () => {
      if (running || !onScreen) return;
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const measure = () => {
      fs = parseFloat(getComputedStyle(box).fontSize) || 16;
      draw();
    };

    let idle = 0;
    const settle = () => {
      const base = Math.floor(target);
      const f = target - base;
      target =
        moving > 0
          ? f > 0.12
            ? base + 1
            : base
          : moving < 0
            ? f < 0.88
              ? base
              : base + 1
            : Math.round(target);
      wake();
    };

    const settleSoon = (ms = 180) => {
      clearTimeout(idle);
      idle = window.setTimeout(settle, ms);
    };

    const nudge = (by: number) => {
      if (n < 2 || !by) return;
      moving = Math.sign(by);
      target += by;
      if (reduced) target = Math.round(target + (by > 0 ? 0.49 : -0.49));
      wake();
    };

    nav.current = {
      step: (d) => {
        moving = d;
        target = Math.round(target) + d;
        wake();
      },
      to: (i) => {
        let d = mod(i - mod(Math.round(target), n), n);
        if (d > n / 2) d -= n;
        moving = Math.sign(d);
        target = Math.round(target) + d;
        wake();
      },
    };

    const draw = () => {
      const step = settings.current.spacing;
      const radius = (fs * 1.18) / ((step * Math.PI) / 180);
      [...box.children].forEach((node, i) => {
        const t = node as HTMLElement;
        let k = mod(i - pos, n);
        if (k > n / 2) k -= n;
        const a = k * step;
        const off = Math.abs(a);
        if (off > 95) {
          t.style.visibility = 'hidden';
          return;
        }
        t.style.visibility = '';
        t.style.transform = `translateY(-50%) translateZ(${(-radius).toFixed(1)}px) rotateX(${(-a).toFixed(2)}deg) translateZ(${radius.toFixed(1)}px)`;
        t.style.opacity = (
          Math.cos((Math.min(off, 90) * Math.PI) / 180) ** 1.6 *
          (off < step / 2 ? 1 : 0.55)
        ).toFixed(3);
        t.style.filter =
          off < 1 ? '' : `blur(${Math.min(6, off * 0.1).toFixed(2)}px)`;
      });

      const at = Math.round(pos);
      while (crossed < at) photo(++crossed, 1);
      while (crossed > at) photo(--crossed, -1);
      const now = mod(crossed, n);
      if (now !== shown) {
        setDir(mod(now - shown, n) <= n / 2 ? 1 : -1);
        shown = now;
        setActive(now);
      }
    };

    const D = 800;
    const SHRINK = 'cubic-bezier(0.5, 0, 0.3, 1)';
    const SHADOW = '0 24px 50px -24px rgba(0,0,0,0.65)';
    const MAX_LEAVE = 6;
    const MAX_GROW = 4;

    type Layer = {
      img: HTMLImageElement;
      role: 'free' | 'base' | 'leave' | 'grow' | 'full';
      item: number;
      anim: Animation | null;
      t: number;
    };

    const layers: Layer[] = layerEls.current
      .filter(Boolean)
      .map((img) => ({ img: img!, role: 'free', item: -1, anim: null, t: 0 }));

    let seq = 0;
    let crossed = safeInitial;
    if (layers[0]) Object.assign(layers[0], { role: 'base', item: safeInitial, t: 0 });

    list.current.forEach((it) => {
      const im = new Image();
      im.src = it.src;
      im.decode().catch(() => {});
    });

    const release = (L: Layer) => {
      L.anim?.cancel();
      L.anim = null;
      L.role = 'free';
      L.img.style.visibility = 'hidden';
      L.img.style.boxShadow = '';
      L.img.style.transform = '';
    };

    const take = (item: number) => {
      let L = layers.find((l) => l.role === 'free');
      if (!L) {
        L =
          layers
            .filter((l) => l.role === 'leave')
            .sort((x, y) => x.t - y.t)[0] ?? layers[0];
      }
      L.anim?.cancel();
      L.anim = null;
      L.item = item;
      const src = list.current[item].src;
      if (L.img.dataset.src !== src) {
        L.img.src = src;
        L.img.dataset.src = src;
      }
      L.img.style.visibility = '';
      L.img.style.transform = '';
      L.t = ++seq;
      return L;
    };

    const scaleOf = (L: Layer) => {
      const m = getComputedStyle(L.img).transform;
      return m && m !== 'none' ? new DOMMatrixReadOnly(m).a : 1;
    };

    const shrink = (L: Layer) => {
      const from = scaleOf(L);
      L.anim?.cancel();
      L.role = 'leave';
      L.t = ++seq;
      L.img.style.zIndex = String(600 - (seq % 500));
      L.img.style.boxShadow = SHADOW;
      const a = L.img.animate(
        { transform: [`scale(${from.toFixed(4)})`, 'scale(0)'] },
        { duration: D * Math.max(0.35, from), easing: SHRINK, fill: 'both' }
      );
      L.anim = a;
      a.onfinish = () => {
        if (L.anim === a) release(L);
      };
      const leaving = layers
        .filter((l) => l.role === 'leave')
        .sort((x, y) => x.t - y.t);
      for (let k = 0; k < leaving.length - MAX_LEAVE; k++) release(leaving[k]);
    };

    const settleBase = () => {
      if (layers.some((l) => l.role === 'grow')) return;
      const done = layers
        .filter((l) => l.role === 'full' || l.role === 'base')
        .sort((x, y) => y.t - x.t);
      const top = done[0];
      if (!top) return;
      done.slice(1).forEach(release);
      top.role = 'base';
      top.img.style.zIndex = '1';
      top.img.style.boxShadow = '';
    };

    const photo = (toAt: number, d: number) => {
      const to = mod(toAt, n);
      if (reduced) {
        layers.filter((l) => l.role !== 'free').forEach(release);
        const B = take(to);
        B.role = 'base';
        B.img.style.zIndex = '1';
        return;
      }
      if (d > 0) {
        layers
          .filter(
            (l) => l.role === 'grow' || l.role === 'full' || l.role === 'base'
          )
          .sort((x, y) =>
            y.role === 'base' ? -1 : x.role === 'base' ? 1 : y.t - x.t
          )
          .forEach(shrink);
        const B = take(to);
        B.role = 'base';
        B.img.style.zIndex = '1';
        B.img.style.boxShadow = '';
        const settleAnim = B.img.animate(
          { transform: ['scale(1.1)', 'scale(1)'] },
          {
            duration: D,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'both',
          }
        );
        B.anim = settleAnim;
        settleAnim.onfinish = () => {
          if (B.anim !== settleAnim) return;
          settleAnim.cancel();
          B.anim = null;
        };
      } else {
        const G = take(to);
        G.role = 'grow';
        G.img.style.zIndex = String(900 + (seq % 90));
        G.img.style.boxShadow = SHADOW;
        const a = G.img.animate(
          { transform: ['scale(0)', 'scale(1)'] },
          { duration: D, easing: SHRINK, fill: 'both' }
        );
        G.anim = a;
        const arrive = () => {
          if (G.anim !== a) return;
          a.cancel();
          G.anim = null;
          G.role = 'full';
          G.img.style.boxShadow = '';
          settleBase();
        };
        a.onfinish = arrive;

        const growing = layers
          .filter((l) => l.role === 'grow')
          .sort((x, y) => x.t - y.t);
        if (growing.length > MAX_GROW) {
          const oldest = growing[0];
          oldest.anim?.cancel();
          oldest.anim = null;
          oldest.role = 'full';
          oldest.img.style.transform = '';
          oldest.img.style.boxShadow = '';
          layers
            .filter(
              (l) => (l.role === 'base' || l.role === 'full') && l.t < oldest.t
            )
            .forEach(release);
        }
      }
    };

    function tick() {
      const now = performance.now();
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      pos +=
        (target - pos) * (reduced ? 1 : 1 - Math.exp(-dt * (held ? 24 : 10)));
      const done = Math.abs(target - pos) < 0.0005 && Number.isInteger(target);
      if (done) pos = target;
      draw();
      if (done || !onScreen) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(tick);
    }

    let hand: {
      x: number;
      y: number;
      from: number;
      id: number;
      last: number;
      t: number;
      v: number;
    } | null = null;
    const PX = 230;
    const along = (e: PointerEvent) => {
      const dx = e.clientX - hand!.x;
      const dy = e.clientY - hand!.y;
      return Math.abs(dx) > Math.abs(dy) ? -dx : -dy;
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as Element).closest('button, a')) return;
      clearTimeout(idle);
      hand = {
        x: e.clientX,
        y: e.clientY,
        from: target,
        id: e.pointerId,
        last: 0,
        t: performance.now(),
        v: 0,
      };
    };

    const onMove = (e: PointerEvent) => {
      if (!hand || e.pointerId !== hand.id) return;
      const d = along(e);
      if (!held && Math.abs(d) < 6) return;
      if (!held) {
        held = true;
        try {
          el.setPointerCapture(e.pointerId);
        } catch {}
      }
      const now = performance.now();
      hand.v = (d - hand.last) / Math.max(1, now - hand.t);
      hand.last = d;
      hand.t = now;
      moving = Math.sign(hand.v) || moving;
      target = hand.from + d / PX;
      if (reduced) target = Math.round(target);
      wake();
    };

    const onUp = (e: PointerEvent) => {
      const h = hand;
      hand = null;
      if (!h || e.pointerId !== h.id) return;
      const wasHeld = held;
      held = false;
      if (!wasHeld) return;
      target += clamp((h.v * 200) / PX, -3, 3);
      settle();
    };

    const onWheel = (e: WheelEvent) => {
      const delta =
        (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) *
        (e.deltaMode === 1 ? 16 : 1);
      const b = el.getBoundingClientRect();
      const fills = Math.abs(b.top) < 4 && b.bottom >= window.innerHeight - 4;
      if (!fills || !delta || n < 2) return;
      e.preventDefault();
      e.stopPropagation();
      nudge(delta / 450);
      settleSoon(reduced ? 60 : 180);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        const currentIdx = mod(Math.round(target), n);
        if (selectCb.current) {
          e.preventDefault();
          selectCb.current(currentIdx, list.current[currentIdx]);
        }
        return;
      }
      const d =
        e.key === 'ArrowDown' || e.key === 'ArrowRight'
          ? 1
          : e.key === 'ArrowUp' || e.key === 'ArrowLeft'
            ? -1
            : 0;
      if (!d) return;
      e.preventDefault();
      nav.current.step(d);
    };

    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      wake();
    });
    io.observe(el);

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();

    // Auto-focus section so arrow keys and Enter work immediately inside the menu
    el.focus({ preventScroll: true });

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('keydown', onKey);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(idle);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('keydown', onKey);
    };
  }, [n, safeInitial]);

  const item = items[active] || items[0];

  return (
    <section
      ref={host}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="Rochas Hotel Menu. Use the arrow keys or scroll to browse destinations, and press Enter to open."
      className={`relative h-[100dvh] w-full cursor-grab touch-none overflow-hidden bg-[#241C1B] text-[#EFE6D5] select-none active:cursor-grabbing group/slider focus-visible:outline-none ${className}`}
    >
      {/* Pooled image stack for zero-stall scaling transitions */}
      <div className="absolute inset-0 isolate z-0 overflow-hidden [contain:strict]">
        {Array.from({ length: 14 }, (_, i) => (
          <img
            key={i}
            ref={(el) => {
              layerEls.current[i] = el;
            }}
            src={i === 0 ? items[safeInitial]?.src : undefined}
            data-src={i === 0 ? items[safeInitial]?.src : undefined}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="absolute inset-0 size-full origin-center object-cover"
            style={{ visibility: i === 0 ? undefined : 'hidden', zIndex: 1 }}
          />
        ))}
        <span role="img" aria-label={item?.alt} className="sr-only" />
      </div>

      {/* Charcoal Earth editorial scrim preserving strong legibility over photography */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[100] bg-[radial-gradient(55%_28%_at_100%_52%,rgba(22,18,19,0.72),rgba(22,18,19,0)_100%),linear-gradient(90deg,rgba(22,18,19,0.78),rgba(36,28,27,0.34)_70%),linear-gradient(0deg,rgba(22,18,19,0.75),rgba(22,18,19,0)_42%)]"
      />

      {/* Horizontal framing hairlines where the active title locks into focus */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[5vw] top-1/2 z-[101] h-[1.35em] -translate-y-1/2 border-y border-[#EFE6D5]/30 text-[clamp(2.75rem,7.8vw,7.25rem)]"
      />

      {/* 3D Cylindrical Word Drum */}
      <div className="absolute inset-0 z-[102] [perspective:1100px]">
        <div
          ref={drum}
          className="font-serif absolute top-1/2 left-[5vw] text-[clamp(2.75rem,7.8vw,7.25rem)] leading-none font-medium uppercase tracking-[-0.02em] [transform-style:preserve-3d]"
        >
          {items.map((it, i) => {
            const isActive = i === active;
            return (
              <button
                key={it.title}
                type="button"
                tabIndex={-1}
                onClick={() => {
                  if (isActive && onSelect) {
                    onSelect(i, it);
                  } else {
                    nav.current.to(i);
                  }
                }}
                aria-label={isActive ? `Open ${it.title}` : `Focus ${it.title}`}
                className={`absolute top-0 left-0 origin-center cursor-pointer whitespace-nowrap [backface-visibility:hidden] focus-visible:outline-none transition-colors ${
                  isActive
                    ? 'text-[#EFE6D5] hover:text-[#C48B3B]'
                    : 'text-[#EFE6D5]/85 hover:text-[#EFE6D5]'
                }`}
                style={{ transform: 'translateY(-50%)' }}
              >
                {it.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Caption & One-Click Open Destination CTA */}
      <div className="pointer-events-none absolute bottom-[calc(max(5vh,1.5rem)+4.25rem)] left-[5vw] z-[103] md:top-1/2 md:right-[5vw] md:bottom-auto md:left-auto md:-translate-y-1/2 flex flex-col md:items-end gap-3.5">
        <p
          aria-live="polite"
          className="max-w-[19rem] py-[0.1em] text-[14px] leading-[22px] text-[#EFE6D5]/88 [clip-path:inset(0_-0.3em)] md:text-right md:text-[15px]"
        >
          <span className="sr-only">
            {active + 1} of {n}: {item?.title}.{' '}
          </span>
          <span
            key={active}
            className="inline-block animate-[drum-in_0.9s_cubic-bezier(0.22,1,0.36,1)_0.08s_both]"
            style={{ ['--dir' as string]: dir }}
          >
            {item?.caption}
          </span>
        </p>

        {onSelect && item && (
          <button
            type="button"
            onClick={() => onSelect(active, item)}
            className="pointer-events-auto inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-[#B85335] hover:bg-[#9E3B4B] text-[#EFE6D5] text-[11px] font-semibold tracking-[0.2em] uppercase transition-colors shadow-lg cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C48B3B]"
          >
            <span>{item.actionLabel || `Explore ${item.title}`}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Count, Chapter Indicator Bars & Up/Down Stepper Arrows */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[103] flex justify-end px-[5vw] pb-[max(5vh,1.5rem)]">
        <div className="pointer-events-auto flex w-full shrink-0 items-center justify-between gap-6 md:w-auto md:justify-end">
          <div className="flex items-center gap-3 md:gap-4">
            <span
              aria-hidden="true"
              className="font-serif shrink-0 py-[0.1em] text-[14px] font-medium whitespace-nowrap tabular-nums [clip-path:inset(0_-0.3em)]"
            >
              <span
                key={active}
                className="inline-block animate-[drum-in_0.9s_cubic-bezier(0.22,1,0.36,1)_both] text-[#EFE6D5]"
                style={{ ['--dir' as string]: dir }}
              >
                {String(active + 1).padStart(2, '0')}
              </span>
              <span className="text-[#C48B3B]">
                {' '}
                / {String(n).padStart(2, '0')}
              </span>
            </span>

            <div className="flex items-center">
              {items.map((it, i) => (
                <button
                  key={it.title}
                  type="button"
                  aria-label={`Focus ${it.title}`}
                  aria-current={i === active ? 'true' : undefined}
                  onClick={() => nav.current.to(i)}
                  className="group/bar grid h-11 cursor-pointer place-items-center px-[3px] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#C48B3B]"
                >
                  <span
                    className={`block h-[2px] rounded-full transition-[width,opacity,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      i === active
                        ? 'w-6 md:w-8 bg-[#B85335] opacity-100'
                        : 'w-2.5 md:w-3.5 bg-[#EFE6D5] opacity-35 group-hover/bar:opacity-75'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {[-1, 1].map((d) => (
              <button
                key={d}
                type="button"
                aria-label={d < 0 ? 'Previous menu item' : 'Next menu item'}
                onClick={() => nav.current.step(d)}
                className="grid size-11 cursor-pointer place-items-center rounded-full border border-[#EFE6D5]/30 bg-[#241C1B]/55 text-[#EFE6D5] transition-[background-color,border-color,transform] duration-300 hover:border-[#B85335] hover:bg-[#B85335] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C48B3B] active:scale-95"
              >
                {d < 0 ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <style>{`@keyframes drum-in { from { transform: translateY(calc(var(--dir, 1) * 135%)); } to { transform: none; } } @media (prefers-reduced-motion: reduce) { [class*="animate-[drum"] { animation: none !important; } }`}</style>

      {/* Accessible Focus Ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[4px] z-[1000] rounded-[2px] opacity-0 ring-2 ring-[#C48B3B] group-focus-visible/slider:opacity-100"
      />
    </section>
  );
}

export default WordDrum;
