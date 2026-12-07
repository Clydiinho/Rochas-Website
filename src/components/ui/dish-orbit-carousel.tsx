import React, { useEffect, useLayoutEffect, useRef, useState } from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import {
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Star,
  ThumbsDown,
  ThumbsUp,
  UtensilsCrossed,
  X,
} from "lucide-react"
import { DISH_ORBIT_FONT_DATA } from "./dish-orbit-font"

gsap.registerPlugin(ScrollTrigger)

/*
 * Dish Orbit Carousel: an editorial menu showcase. The plated dish sits on
 * the left; changing dish swings it out over the top on a wide orbit while the
 * next plate swings in from the other side. The two-weight title wipes out and
 * back in (thin line from the right, heavy line from the left), the chef card
 * and its coloured rating badge cross-fade, and a pastel arc behind the scene
 * turns and takes the dish's colour. Scroll drives it: the stage pins and
 * each stretch of scroll brings the next dish, endlessly both ways. Arrows,
 * thumbnails, the side pager, arrow keys and swipes jump too.
 */

export type DishCategory = "breakfast" | "lunch" | "dinner" | "dessert"

export type Dish = {
  id?: string
  category?: DishCategory
  /** The thin first title line, e.g. "Char grill". */
  title: string
  /** The heavy second title line, e.g. "Ribeye". */
  subtitle: string
  /** Plate photo, ideally a top-down cut-out (transparent PNG/WebP or square studio circle). */
  image: string
  /** Crops square white-studio overhead circular plates tightly to the ceramic rim. */
  circularCrop?: boolean
  alt?: string
  /** Small line above the title. Defaults to "#n Most loved dish". */
  eyebrow?: string
  /** Two-line label under the thumbnail. Defaults to title + subtitle. */
  label?: string
  rating: number
  chef: string
  /** Kitchen or restaurant, under the chef's name. */
  kitchen?: string
  description: string
  likes: number
  ingredients?: string[]
  /** Badge and band colour: hex or rgb(), so the band can morph between dishes. */
  accent: string
}

export type DishOrbitCarouselProps = {
  dishes: Dish[]
  /** Optional externally controlled dish index (e.g. from expandable left menu list). */
  activeIndex?: number
  /** Root height. A definite length: percentages collapse on a host page. */
  height?: string
  /** Optional photo behind the display, e.g. a kitchen wall. Washed by the theme background. */
  backdrop?: string
  /** Scroll on forever: past the last dish comes the first again, and up from the first, the last. */
  loop?: boolean
  /** Embedded display face (Outfit, OFL). Pass null to use the host's font. */
  fontSrc?: string | null
  /** Optional custom scroll container (required when mounted inside a fixed scrollable modal). */
  scroller?: HTMLElement | null
  /** Primary dish order / enquiry handler. */
  onOrder?: (dish: Dish, index: number) => void
  /** Optional secondary preview/story handler; defaults to toggling overview vs ingredients. */
  onInspect?: (dish: Dish, index: number) => void
  /** Optional close button inside the carousel header. */
  onClose?: () => void
  onChange?: (index: number) => void
  orderLabel?: string
  className?: string
}

export function wrapIndex(i: number, n: number): number {
  if (n <= 0) return 0
  return ((Math.round(i) % n) + n) % n
}

/** Which way to swing when jumping from one dish to another: the shorter way round. */
export function stepDirection(from: number, to: number, n: number): 1 | -1 {
  if (n <= 0) return 1
  const fwd = (((to - from) % n) + n) % n
  return fwd <= n - fwd ? 1 : -1
}

/** Scroll stretches in the section: one per dish change, plus one back round to the first when looping. */
export function scrollSteps(n: number, loop: boolean): number {
  return Math.max(0, loop ? n : n - 1)
}

/** The scroll stretch for dish `i` nearest the current one (when looping, dish 0 is also the last stretch). */
export function segmentFor(i: number, current: number, n: number, loop: boolean): number {
  return loop && i === 0 && current > n / 2 ? n : i
}

/** First thumbnail shown in the strip window, keeping the current one in view. */
export function stripStart(index: number, n: number, visible: number): number {
  if (n <= visible) return 0
  return Math.max(0, Math.min(index - 1, n - visible))
}

/** Title font size so a line of `chars` characters fits `width` px at `em` average glyph width. */
export function fitSize(chars: number, max: number, width: number, em: number): number {
  return Math.min(max, width / (Math.max(1, chars) * em))
}

/**
 * The pastel band: a thick stroke along the plates' orbit circle, tapering at
 * both ends. Angles in degrees, screen space (0 = right, 90 = straight down).
 */
export function arcPath(
  a0: number,
  a1: number,
  cx: number,
  cy: number,
  r: number,
  w: number,
  steps = 48
): string {
  const outer: string[] = []
  const inner: string[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180
    const h = (w / 2) * Math.pow(Math.sin(Math.PI * t), 0.45)
    const c = Math.cos(a)
    const s = Math.sin(a)
    outer.push((cx + c * (r + h)).toFixed(1) + " " + (cy + s * (r + h)).toFixed(1))
    inner.push((cx + c * (r - h)).toFixed(1) + " " + (cy + s * (r - h)).toFixed(1))
  }
  return "M" + outer.join("L") + "L" + inner.reverse().join("L") + "Z"
}

/** Where the band rests for each dish, as [start, end] angles along the orbit. */
export const ARC_REST = [
  [50, 98],
  [46, 124],
  [60, 126],
  [40, 100],
]
export function arcRest(index: number): number[] {
  return ARC_REST[((index % ARC_REST.length) + ARC_REST.length) % ARC_REST.length]
}

/** The band mid-swap: it stretches to trail between the outgoing and incoming plate. */
export const ARC_SWEEP = [38, 146]

// The plates' orbit: its pivot sits above the canvas (the .dsh-orbit transform-origin).
const ORBIT_X = 299
const ORBIT_Y = -450
const ORBIT_R = 650
const SCROLL_PER_DISH = 0.7
const SWING = 50
const ITEM = 118
const VISIBLE = 4

const FONT = "dsh-face"

const CSS =
  ".dsh-trk{position:relative;width:100%;" +
  "--color-background:var(--color-canvas,#EFE6D5);" +
  "--color-foreground:var(--color-ink,#381E22);" +
  "--color-primary:var(--color-terracotta,#B85335);" +
  "--color-muted-foreground:rgba(56,30,34,0.72)}" +
  ".dsh-root{position:sticky;top:0;overflow:hidden;width:100%;background:var(--color-background);color:var(--color-foreground);" +
  "font-family:" +
  FONT +
  ",Inter,ui-sans-serif,system-ui,sans-serif;container-type:inline-size;-webkit-tap-highlight-color:transparent}" +
  ".dsh-root *{box-sizing:border-box}" +
  ".dsh-bd{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;pointer-events:none}" +
  ".dsh-wash{position:absolute;inset:0;background:color-mix(in oklab,var(--color-background) 48%,transparent);pointer-events:none}" +
  ".dsh-dim{position:absolute;inset:0;background:var(--color-background);mix-blend-mode:multiply;opacity:.62;pointer-events:none}" +
  ".dsh-root:focus-visible{outline:2px solid var(--color-primary);outline-offset:-4px}" +
  ".dsh-canvas{position:absolute;left:50%;top:50%;width:960px;height:520px;transform:translate(-50%,-50%) scale(var(--dsh-s,1));transform-origin:50% 50%}" +
  ".dsh-arc{position:absolute;left:0;top:0;width:960px;height:520px;overflow:visible;pointer-events:none}" +
  ".dsh-btn{appearance:none;border:0;background:none;color:inherit;font:inherit;padding:0;margin:0;cursor:pointer}" +
  ".dsh-btn:focus-visible{outline:2px solid var(--color-primary);outline-offset:3px;border-radius:10px}" +
  ".dsh-top{position:absolute;left:722px;top:44px;width:223px;display:flex;align-items:center;justify-content:space-between;gap:10px;z-index:5}" +
  ".dsh-brand{display:flex;flex-direction:column;gap:2px}" +
  ".dsh-brand-kicker{font-size:9px;font-weight:700;letter-spacing:.22em;text-transform:uppercase;color:var(--color-primary)}" +
  ".dsh-brand-title{font-family:'Bodoni Moda',serif;font-size:15px;font-weight:600;letter-spacing:.04em;color:var(--color-foreground)}" +
  ".dsh-close{width:38px;height:38px;display:grid;place-items:center;border-radius:999px;" +
  "background:color-mix(in oklab,var(--color-foreground) 9%,transparent);border:1px solid color-mix(in oklab,var(--color-foreground) 16%,transparent);transition:background .2s,color .2s}" +
  ".dsh-close:hover{background:var(--color-primary);color:#EFE6D5;border-color:var(--color-primary)}" +
  ".dsh-pager{position:absolute;left:76px;top:172px;display:flex;flex-direction:column;align-items:center;gap:7px}" +
  ".dsh-dot{width:14px;height:10px;display:grid;place-items:center}" +
  ".dsh-dot i{display:block;width:3px;height:3px;border-radius:3px;background:var(--color-foreground);opacity:.45;transition:height .45s cubic-bezier(.3,.7,.2,1),opacity .3s}" +
  ".dsh-dot[aria-current] i{height:22px;opacity:.92;background:var(--color-primary)}" +
  ".dsh-dot[aria-current]{height:26px}" +
  ".dsh-dot{transition:height .45s cubic-bezier(.3,.7,.2,1)}" +
  ".dsh-plates{position:absolute;left:130px;top:82px;width:245px;height:245px;touch-action:pan-y}" +
  ".dsh-orbit{position:absolute;inset:0;transform-origin:69% -217%;visibility:hidden;will-change:transform}" +
  ".dsh-orbit>img{display:block;width:245px;height:245px;max-width:none;object-fit:contain;user-select:none;-webkit-user-drag:none;" +
  "filter:drop-shadow(0 16px 22px rgba(36,28,27,.24)) drop-shadow(0 3px 5px rgba(36,28,27,.14))}" +
  ".dsh-head{position:absolute;left:388px;top:96px;width:330px;height:150px}" +
  ".dsh-hd{position:absolute;inset:0;visibility:hidden}" +
  ".dsh-eye{font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--color-primary);margin:0 0 4px 2px}" +
  ".dsh-t1,.dsh-t2{display:block;white-space:nowrap;line-height:1;text-transform:uppercase;margin:0}" +
  ".dsh-t1{font-weight:200;letter-spacing:-.015em;margin-top:6px}" +
  ".dsh-t2{font-weight:800;letter-spacing:-.025em;margin-top:6px;color:color-mix(in oklab,var(--color-foreground) 90%,transparent)}" +
  ".dsh-acts{position:absolute;left:390px;top:276px;display:flex;align-items:center;gap:22px;font-size:12px;font-weight:600;letter-spacing:.04em}" +
  ".dsh-acts .dsh-btn{display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:999px;transition:background .2s,color .2s,transform .2s}" +
  ".dsh-act-sec{background:color-mix(in oklab,var(--color-foreground) 8%,transparent);color:var(--color-foreground)}" +
  ".dsh-act-sec:hover{background:color-mix(in oklab,var(--color-foreground) 15%,transparent)}" +
  ".dsh-act-pri{background:var(--color-primary);color:#EFE6D5;box-shadow:0 8px 18px -10px rgba(56,30,34,.55)}" +
  ".dsh-act-pri:hover{background:#381E22}" +
  ".dsh-card{position:absolute;left:722px;top:128px;width:223px;padding:18px 20px 20px;border-radius:20px;" +
  "background:color-mix(in oklab,var(--color-background) 78%,transparent);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);" +
  "border:1px solid color-mix(in oklab,var(--color-foreground) 10%,transparent);" +
  "box-shadow:0 1px 0 rgba(255,255,255,.45) inset,0 18px 40px -24px rgba(36,28,27,.28)}" +
  ".dsh-tabs{display:flex;justify-content:space-between;padding:0 6px 0 6px;font-size:12px;margin-bottom:18px}" +
  ".dsh-tab{color:var(--color-muted-foreground);font-weight:500;padding:3px 0;border-bottom:2px solid transparent;transition:color .2s,border-color .2s}" +
  ".dsh-tab[aria-selected=true]{color:var(--color-foreground);font-weight:600;border-bottom-color:var(--color-primary)}" +
  ".dsh-bodies{display:grid}" +
  ".dsh-body{grid-area:1/1;visibility:hidden}" +
  ".dsh-rate{position:relative;height:62px;margin:0 0 14px 4px}" +
  ".dsh-badge{position:absolute;left:0;top:0;width:46px;height:62px;border-radius:10px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:9px}" +
  ".dsh-num{position:absolute;left:10px;top:4px;font-size:36px;font-weight:700;letter-spacing:-.04em;line-height:1;color:var(--color-foreground)}" +
  ".dsh-chef{font-size:18px;font-weight:600;letter-spacing:-.01em;margin:0}" +
  ".dsh-kit{font-size:10.5px;color:var(--color-muted-foreground);margin:3px 0 12px}" +
  ".dsh-desc{font-size:12.5px;line-height:1.4;margin:0;min-height:54px}" +
  ".dsh-ing{display:flex;flex-wrap:wrap;gap:5px;margin:0;padding:0;list-style:none;min-height:54px;align-content:flex-start}" +
  ".dsh-ing li{font-size:11px;padding:4px 9px;border-radius:99px;background:color-mix(in oklab,var(--color-foreground) 8%,transparent)}" +
  ".dsh-react{display:flex;gap:10px;margin-top:18px}" +
  ".dsh-like{display:flex;align-items:center;gap:8px;height:34px;padding:0 14px 0 11px;border-radius:99px;font-size:11px;font-weight:500;" +
  "background:color-mix(in oklab,var(--color-foreground) 7%,transparent);transition:background .25s,color .25s}" +
  ".dsh-like[aria-pressed=true]{background:color-mix(in oklab,var(--color-primary) 18%,transparent);color:var(--color-primary)}" +
  ".dsh-meh{width:34px;height:34px;display:grid;place-items:center;border-radius:99px;background:color-mix(in oklab,var(--color-foreground) 7%,transparent);transition:background .25s,color .25s}" +
  ".dsh-meh[aria-pressed=true]{background:color-mix(in oklab,var(--color-foreground) 16%,transparent)}" +
  ".dsh-strip{position:absolute;left:130px;top:362px;width:550px;height:122px;display:flex;align-items:center}" +
  ".dsh-arrow{width:36px;height:36px;display:grid;place-items:center;flex:none;border-radius:999px;transition:background .2s}" +
  ".dsh-arrow:hover{background:color-mix(in oklab,var(--color-foreground) 9%,transparent)}" +
  ".dsh-win{position:relative;width:" +
  ITEM * VISIBLE +
  "px;height:122px;overflow:hidden;flex:none;margin:0 2px;" +
  "-webkit-mask-image:linear-gradient(90deg,#000 88%,transparent);mask-image:linear-gradient(90deg,#000 88%,transparent)}" +
  ".dsh-track{position:absolute;left:0;top:0;display:flex;transition:transform .6s cubic-bezier(.65,0,.35,1)}" +
  ".dsh-th{width:" +
  ITEM +
  "px;height:122px;display:flex;justify-content:center;padding-top:3px}" +
  ".dsh-th .dsh-btn{width:84px;height:116px;border-radius:14px;display:flex;flex-direction:column;align-items:center;gap:7px;padding-top:9px;transition:background .45s}" +
  ".dsh-th .dsh-btn[aria-current]{background:color-mix(in oklab,var(--color-background) 70%,transparent);box-shadow:0 10px 24px -16px rgba(36,28,27,.3)}" +
  ".dsh-th img{width:56px;height:56px;max-width:none;object-fit:contain;filter:drop-shadow(0 4px 6px rgba(36,28,27,.18));transition:transform .45s}" +
  ".dsh-th .dsh-btn[aria-current] img{transform:scale(1.06)}" +
  ".dsh-th span{font-size:10px;line-height:1.25;text-align:center;font-weight:500;color:color-mix(in oklab,var(--color-foreground) 80%,transparent);max-width:78px}" +
  ".dsh-mob-nav{display:none;align-items:center;justify-content:center;gap:14px;margin-top:12px}" +
  ".dsh-mob-btn{width:40px;height:40px;border-radius:999px;display:grid;place-items:center;background:color-mix(in oklab,var(--color-foreground) 8%,transparent);border:1px solid color-mix(in oklab,var(--color-foreground) 14%,transparent)}" +
  ".dsh-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
  "@container (max-width:639px){" +
  ".dsh-canvas{position:relative;left:auto;top:auto;width:100%;height:auto;transform:none;display:flex;flex-direction:column;align-items:center;padding:16px 16px 24px}" +
  ".dsh-arc{width:200%;height:auto;left:-60%;top:-30px}" +
  ".dsh-top{position:relative;left:auto;top:auto;width:100%;max-width:420px;margin-bottom:4px}" +
  ".dsh-pager{left:14px;top:158px}" +
  ".dsh-plates{position:relative;left:auto;top:auto;width:min(48vw,28dvh);height:min(48vw,28dvh);margin-top:4px}" +
  ".dsh-orbit>img{width:100%;height:100%}" +
  ".dsh-head{position:relative;left:auto;top:auto;width:100%;height:112px;margin-top:10px}" +
  ".dsh-hd{text-align:center;transform:scale(.76);transform-origin:50% 0}" +
  ".dsh-acts{position:relative;left:auto;top:auto;margin-top:4px;gap:12px;flex-wrap:wrap;justify-content:center}" +
  ".dsh-card{position:relative;left:auto;top:auto;width:100%;max-width:420px;margin-top:12px}" +
  ".dsh-strip{display:none}" +
  ".dsh-mob-nav{display:flex}" +
  "}"

const HIDE_1 = "inset(0% 0% 0% 100%)"
const HIDE_2 = "inset(0% 100% 0% 0%)"
const SHOW = "inset(0% 0% 0% 0%)"

export function DishOrbitCarousel({
  dishes,
  activeIndex,
  height = "100dvh",
  backdrop,
  loop = true,
  fontSrc = DISH_ORBIT_FONT_DATA,
  scroller,
  onOrder,
  onInspect,
  onClose,
  onChange,
  orderLabel = "Reserve Table",
  className,
}: DishOrbitCarouselProps) {
  const n = dishes.length
  const initialIdx =
    typeof activeIndex === "number" && n > 0 ? wrapIndex(activeIndex, n) : 0
  const [index, setIndex] = useState(initialIdx)
  const [tab, setTab] = useState<"overview" | "ingredients">("overview")
  const [liked, setLiked] = useState<Record<number, boolean>>({})
  const [disliked, setDisliked] = useState<Record<number, boolean>>({})

  const trackRef = useRef<HTMLDivElement | null>(null)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const stRef = useRef<ScrollTrigger | null>(null)
  const segRef = useRef(0)
  const indexRef = useRef(initialIdx)
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange
  const goRef = useRef<(to: number, dir?: 1 | -1) => void>(() => {})
  const orbits = useRef<(HTMLDivElement | null)[]>([])
  const heads = useRef<(HTMLDivElement | null)[]>([])
  const bodies = useRef<(HTMLDivElement | null)[]>([])
  const arcRef = useRef<SVGPathElement | null>(null)
  const arc = useRef({ a0: 0, a1: 0 })
  const shown = useRef(-1)
  const dirRef = useRef<1 | -1>(1)
  const tlRef = useRef<gsap.core.Timeline | null>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)

  // Fit the 960 x 520 design canvas cleanly inside the viewport / container.
  useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const fit = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      el.style.setProperty("--dsh-s", String(Math.min(w / 960, h / 520, 1.55)))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Animated GSAP orbit + wipe + arc morph swap
  useLayoutEffect(() => {
    const from = shown.current
    const to = index
    const parts = (i: number) => {
      const head = heads.current[i]
      return {
        orbit: orbits.current[i],
        head,
        eye: head ? head.querySelector(".dsh-eye") : null,
        t1: head ? head.querySelector(".dsh-t1") : null,
        t2: head ? head.querySelector(".dsh-t2") : null,
        body: bodies.current[i],
      }
    }
    const drawArc = () =>
      arcRef.current?.setAttribute(
        "d",
        arcPath(arc.current.a0, arc.current.a1, ORBIT_X, ORBIT_Y, ORBIT_R, 118)
      )
    const rest = arcRest(to)
    const tint = dishes[to] ? dishes[to].accent : "transparent"

    if (tlRef.current) tlRef.current.progress(1).kill()
    const b = parts(to)

    if (from === -1 || from === to) {
      for (let i = 0; i < n; i++) {
        if (i !== to) {
          const p = parts(i)
          gsap.set([p.orbit, p.head, p.body], { autoAlpha: 0 })
        }
      }
      gsap.set([b.orbit, b.head, b.body, b.eye], { autoAlpha: 1, rotation: 0, y: 0 })
      if (b.t1) gsap.set(b.t1, { clipPath: SHOW })
      if (b.t2) gsap.set(b.t2, { clipPath: SHOW })
      arc.current.a0 = rest[0]
      arc.current.a1 = rest[1]
      drawArc()
      if (arcRef.current) gsap.set(arcRef.current, { fill: tint })
      shown.current = to
      return
    }

    const a = parts(from)
    const d = dirRef.current
    const tl = gsap.timeline({
      onComplete: () => {
        tlRef.current = null
      },
    })
    tlRef.current = tl

    // Plate orbit swing
    tl.to(a.orbit, { rotation: SWING * d, duration: 0.62, ease: "power2.in" }, 0)
      .set(a.orbit, { autoAlpha: 0, rotation: 0 }, 0.62)
      .fromTo(
        b.orbit,
        { autoAlpha: 1, rotation: -SWING * d },
        { rotation: 0, duration: 0.95, ease: "power3.out" },
        0.3
      )

    // Title clip wipe
    if (a.t1) tl.to(a.t1, { clipPath: HIDE_1, duration: 0.42, ease: "power2.in" }, 0)
    if (a.t2) tl.to(a.t2, { clipPath: HIDE_2, duration: 0.42, ease: "power2.in" }, 0.06)
    if (a.eye) tl.to(a.eye, { autoAlpha: 0, duration: 0.25 }, 0)
    tl.set(a.head, { autoAlpha: 0 }, 0.5)
      .set(b.head, { autoAlpha: 1 }, 0.5)
    if (b.eye) {
      tl.fromTo(b.eye, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" }, 0.55)
    }
    if (b.t1) {
      tl.fromTo(b.t1, { clipPath: HIDE_1 }, { clipPath: SHOW, duration: 0.7, ease: "power3.out" }, 0.55)
    }
    if (b.t2) {
      tl.fromTo(b.t2, { clipPath: HIDE_2 }, { clipPath: SHOW, duration: 0.7, ease: "power3.out" }, 0.62)
    }

    // Chef / tasting card cross-fade
    tl.to(a.body, { autoAlpha: 0, y: -6, duration: 0.3, ease: "power1.in" }, 0.05)
      .set(b.body, { autoAlpha: 1, y: 0 }, 0.4)
    if (b.body) {
      tl.fromTo(
        b.body.children,
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.06, ease: "power2.out" },
        0.4
      )
    }

    // Pastel arc morph & sweep
    tl.to(arc.current, { a0: ARC_SWEEP[0], a1: ARC_SWEEP[1], duration: 0.6, ease: "power2.inOut", onUpdate: drawArc }, 0)
      .to(arc.current, { a0: rest[0], a1: rest[1], duration: 0.85, ease: "power3.out", onUpdate: drawArc }, 0.6)
    if (arcRef.current) {
      tl.to(arcRef.current, { fill: tint, duration: 1.1, ease: "power1.inOut" }, 0.1)
    }
    shown.current = to
  }, [index, n, dishes])

  useEffect(() => () => { tlRef.current?.kill() }, [])

  const select = (next: number, dir: 1 | -1) => {
    if (next === indexRef.current) return
    dirRef.current = dir
    indexRef.current = next
    setIndex(next)
    onChangeRef.current?.(next)
  }

  // Bind ScrollTrigger to either explicit modal scroller or window
  const steps = scrollSteps(n, loop)
  useEffect(() => {
    const track = trackRef.current
    if (!track || steps < 1) return

    const trigger = ScrollTrigger.create({
      trigger: track,
      scroller: scroller || undefined,
      start: "top top",
      end: "bottom bottom",
      snap: {
        snapTo: 1 / steps,
        duration: { min: 0.3, max: 0.8 },
        delay: 0.08,
        ease: "power2.inOut",
      },
      onUpdate: (self) => {
        if (loop && self.progress >= 1 && self.direction > 0) {
          segRef.current = 0
          self.scroll(self.start + 1)
          select(0, 1)
          return
        }
        const seg = Math.round(self.progress * steps)
        if (seg === segRef.current) return
        const dir = seg > segRef.current ? 1 : -1
        segRef.current = seg
        select(wrapIndex(seg, n), dir)
      },
    })

    let raf = 0
    const onWheel = (e: WheelEvent) => {
      const y = trigger.scroll()
      if (!loop || e.deltaY >= 0 || y < trigger.start - 1 || y > trigger.start + 1) return
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        segRef.current = n - 1
        trigger.scroll(trigger.start + ((trigger.end - trigger.start) * (n - 1)) / steps)
        select(n - 1, -1)
      })
    }

    const wheelTarget: HTMLElement | Window = scroller || window
    wheelTarget.addEventListener("wheel", onWheel as EventListener, { passive: true })
    stRef.current = trigger
    ScrollTrigger.refresh()

    return () => {
      cancelAnimationFrame(raf)
      wheelTarget.removeEventListener("wheel", onWheel as EventListener)
      trigger.kill()
      stRef.current = null
    }
  }, [steps, loop, n, scroller])

  const go = (to: number, dir?: 1 | -1) => {
    if (n < 2) return
    const next = wrapIndex(to, n)
    if (next === indexRef.current) return
    const st = stRef.current
    const y = st ? st.scroll() : 0
    if (st && y >= st.start - 1 && y <= st.end + 1) {
      const seg = segmentFor(next, segRef.current, n, loop)
      segRef.current = seg
      st.scroll(st.start + ((st.end - st.start) * seg) / steps)
    }
    select(next, dir ?? stepDirection(indexRef.current, next, n))
  }
  goRef.current = go

  useEffect(() => {
    if (typeof activeIndex !== "number" || n === 0) return
    const clamped = wrapIndex(activeIndex, n)
    if (clamped !== indexRef.current) {
      goRef.current(clamped)
    }
  }, [activeIndex, n])

  const step = (d: 1 | -1) => go(index + d, d)

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault()
      step(1)
    } else if (e.key === "ArrowLeft") {
      e.preventDefault()
      step(-1)
    }
  }
  const onPointerDown = (e: React.PointerEvent) => {
    swipe.current = { x: e.clientX, y: e.clientY }
  }
  const onPointerUp = (e: React.PointerEvent) => {
    const s = swipe.current
    swipe.current = null
    if (!s) return
    const dx = e.clientX - s.x
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.4) {
      step(dx < 0 ? 1 : -1)
    }
  }

  const start = stripStart(index, n, VISIBLE)
  const dish = dishes[index]

  return (
    <div
      ref={trackRef}
      className={"dsh-trk" + (className ? " " + className : "")}
      style={{ height: `calc(${height} * ${1 + steps * SCROLL_PER_DISH})` }}
    >
      <div
        ref={rootRef}
        className="dsh-root"
        style={{ height }}
        role="region"
        aria-roledescription="carousel"
        aria-label="Rochas Restaurant Menu Dishes"
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        <style>
          {(fontSrc
            ? `@font-face{font-family:${FONT};src:url(${fontSrc}) format('woff2');font-weight:100 900;font-display:swap}`
            : "") + CSS}
        </style>

        {backdrop ? (
          <img className="dsh-bd" src={backdrop} alt="" width={1200} height={900} />
        ) : null}
        {backdrop ? <div className="dsh-dim" /> : null}
        {backdrop ? <div className="dsh-wash" /> : null}

        <div className="dsh-canvas">
          <svg className="dsh-arc" viewBox="0 0 960 520" aria-hidden="true">
            <path ref={arcRef} style={{ opacity: 0.42 }} />
          </svg>

          <div className="dsh-top">
            <div className="dsh-brand">
              <span className="dsh-brand-kicker">
                Rochas Restaurant · 0{index + 1} / 0{n}
              </span>
              <span className="dsh-brand-title">Kitchen Showcase</span>
            </div>
            {onClose ? (
              <button
                type="button"
                className="dsh-btn dsh-close"
                aria-label="Close restaurant menu"
                onClick={onClose}
              >
                <X className="w-4 h-4" />
              </button>
            ) : null}
          </div>

          <div className="dsh-pager" role="tablist" aria-label="Choose a dish">
            {dishes.map((d, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                className="dsh-btn dsh-dot"
                aria-selected={i === index}
                aria-current={i === index ? "true" : undefined}
                aria-label={`${d.title} ${d.subtitle}`}
                onClick={() => go(i)}
              >
                <i />
              </button>
            ))}
          </div>

          <div
            className="dsh-plates"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => (swipe.current = null)}
          >
            {dishes.map((d, i) => (
              <div
                key={i}
                ref={(el) => {
                  orbits.current[i] = el
                }}
                className="dsh-orbit"
                aria-hidden={i !== index}
              >
                <img
                  src={d.image}
                  alt={d.alt ?? `${d.title} ${d.subtitle}`}
                  width={245}
                  height={245}
                  draggable={false}
                  style={
                    d.circularCrop
                      ? {
                          clipPath: "circle(35.8% at 50% 50%)",
                          transform: "scale(1.32)",
                        }
                      : undefined
                  }
                />
              </div>
            ))}
          </div>

          <div className="dsh-head" aria-live="polite">
            {dishes.map((d, i) => (
              <div
                key={i}
                ref={(el) => {
                  heads.current[i] = el
                }}
                className="dsh-hd"
                aria-hidden={i !== index}
              >
                <p className="dsh-eye">{d.eyebrow ?? `#${i + 1} Kitchen Selection`}</p>
                <h2 style={{ margin: 0, font: "inherit" }}>
                  <span
                    className="dsh-t1"
                    style={{ fontSize: `${fitSize(d.title.length, 56, 330, 0.56)}px` }}
                  >
                    {d.title}
                  </span>
                  <span
                    className="dsh-t2"
                    style={{ fontSize: `${fitSize(d.subtitle.length, 62, 320, 0.64)}px` }}
                  >
                    {d.subtitle}
                  </span>
                </h2>
              </div>
            ))}
          </div>

          <div className="dsh-acts">
            <button
              type="button"
              className="dsh-btn dsh-act-sec"
              onClick={() => {
                if (onInspect && dish) {
                  onInspect(dish, index)
                } else {
                  setTab((prev) => (prev === "ingredients" ? "overview" : "ingredients"))
                }
              }}
            >
              <ChefHat className="w-3.5 h-3.5" />
              <span>{tab === "ingredients" ? "View Overview" : "Ingredients"}</span>
            </button>

            <button
              type="button"
              className="dsh-btn dsh-act-pri"
              onClick={() => dish && onOrder?.(dish, index)}
            >
              <UtensilsCrossed className="w-3.5 h-3.5" />
              <span>{orderLabel}</span>
            </button>
          </div>

          <div className="dsh-card">
            <div className="dsh-tabs" role="tablist" aria-label="Dish details">
              {(["overview", "ingredients"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  className="dsh-btn dsh-tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                >
                  {t === "overview" ? "Overview" : "Ingredients"}
                </button>
              ))}
            </div>
            <div className="dsh-bodies">
              {dishes.map((d, i) => (
                <div
                  key={i}
                  ref={(el) => {
                    bodies.current[i] = el
                  }}
                  className="dsh-body"
                  aria-hidden={i !== index}
                >
                  <div className="dsh-rate">
                    <div className="dsh-badge" style={{ background: d.accent }}>
                      <Star className="w-3 h-3 fill-[#381E22] text-[#381E22] opacity-80" />
                    </div>
                    <span
                      className="dsh-num"
                      aria-label={`Rated ${d.rating.toFixed(1)} out of 5`}
                    >
                      {d.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="dsh-chef">{d.chef}</p>
                  <p className="dsh-kit">{d.kitchen ?? "\u00a0"}</p>
                  {tab === "overview" || !d.ingredients?.length ? (
                    <p className="dsh-desc">{d.description}</p>
                  ) : (
                    <ul className="dsh-ing">
                      {d.ingredients.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  )}
                  <div className="dsh-react">
                    <button
                      type="button"
                      className="dsh-btn dsh-like"
                      aria-pressed={!!liked[i]}
                      tabIndex={i === index ? 0 : -1}
                      onClick={() => {
                        setLiked((s) => ({ ...s, [i]: !s[i] }))
                        setDisliked((s) => ({ ...s, [i]: false }))
                      }}
                    >
                      <ThumbsUp
                        className={`w-3.5 h-3.5 ${liked[i] ? "fill-current" : ""}`}
                      />
                      <span>{d.likes + (liked[i] ? 1 : 0)} likes</span>
                    </button>
                    <button
                      type="button"
                      className="dsh-btn dsh-meh"
                      aria-pressed={!!disliked[i]}
                      aria-label="Not for me"
                      tabIndex={i === index ? 0 : -1}
                      onClick={() => {
                        setDisliked((s) => ({ ...s, [i]: !s[i] }))
                        setLiked((s) => ({ ...s, [i]: false }))
                      }}
                    >
                      <ThumbsDown
                        className={`w-3.5 h-3.5 ${disliked[i] ? "fill-current" : ""}`}
                      />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="dsh-strip">
            <button
              type="button"
              className="dsh-btn dsh-arrow"
              aria-label="Previous dish"
              onClick={() => step(-1)}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="dsh-win">
              <div
                className="dsh-track"
                style={{ transform: `translateX(${-start * ITEM}px)` }}
              >
                {dishes.map((d, i) => (
                  <div key={i} className="dsh-th">
                    <button
                      type="button"
                      className="dsh-btn"
                      aria-current={i === index ? "true" : undefined}
                      onClick={() => go(i)}
                    >
                      <img
                        src={d.image}
                        alt=""
                        width={56}
                        height={56}
                        draggable={false}
                        style={
                          d.circularCrop
                            ? {
                                clipPath: "circle(35.8% at 50% 50%)",
                                transform: "scale(1.28)",
                              }
                            : undefined
                        }
                      />
                      <span>{d.label ?? `${d.title} ${d.subtitle}`}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <button
              type="button"
              className="dsh-btn dsh-arrow"
              aria-label="Next dish"
              onClick={() => step(1)}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Mobile touch pagination bar */}
          <div className="dsh-mob-nav">
            <button
              type="button"
              className="dsh-btn dsh-mob-btn"
              aria-label="Previous dish"
              onClick={() => step(-1)}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-[11px] font-semibold tracking-[0.18em] uppercase opacity-75">
              0{index + 1} / 0{n}
            </span>
            <button
              type="button"
              className="dsh-btn dsh-mob-btn"
              aria-label="Next dish"
              onClick={() => step(1)}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <p className="dsh-sr" aria-live="polite">
          {dish ? `Dish ${index + 1} of ${n}: ${dish.title} ${dish.subtitle}` : ""}
        </p>
      </div>
    </div>
  )
}

export default DishOrbitCarousel
