"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import styles from "./page.module.css";

// The \n forces the first line break; `white-space: pre-wrap` keeps it as two
// lines on every screen (long second line still wraps further on tiny screens).
const HEADING = "Crafting experiences\nacross pixels, light & words";
const HEADING_LABEL = "Crafting experiences across pixels, light & words";
// Two-tone heading: "Crafting experiences across" is white, the rest is pink.
const HEADING_SPLIT = HEADING.indexOf(" pixels");
// Bio as plain text plus linked names. Each link opens in a new tab.
type BioPart = string | { text: string; href: string };
const BIO: BioPart[] = [
  "A designer, fine art photographer, and poet from Afghanistan, based in Istanbul, Türkiye. With 9+ years of experience across e-commerce, humanitarian technology, and editorial media, he serves as Creative Lead and Product Manager at ",
  { text: "Aseel", href: "https://aseelapp.com/mohib" },
  " and is the founder of ",
  { text: "Bibin Photography Magazine", href: "https://bibinmagazine.com/" },
  ". Formerly a journalist and photojournalist at ",
  { text: "Khaama Press News Agency", href: "https://www.khaama.com/persian/archives/author/mohib" },
  ", his photographic work has been exhibited internationally and featured in international publications.",
];

// How much the About photo settles (shrinks) once the bio has finished appearing.
const SETTLE_PX = 16;

// Shown bottom-left on About. (These were the overlay menu's social row before the
// menu was removed.)
const SOCIALS = [
  {
    label: "Instagram",
    href: "https://instagram.com/mohibaliphotography",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="5.4" />
        <circle cx="12" cy="12" r="4.2" />
        <circle cx="17.6" cy="6.4" r="1.1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    label: "X",
    href: "https://x.com/mohibaliphotos",
    icon: (
      <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.66l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/mohibalialtaf/",
    // Filled-square LinkedIn badge (the "in" is negative space, so it shows the
    // white pill through it) — matches the reference.
    icon: (
      <svg width="21" height="21" viewBox="0 0 16 16" fill="currentColor">
        <path d="M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854V1.146zm4.943 12.248V6.169H2.542v7.225h2.401zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248-.822 0-1.359.54-1.359 1.248 0 .694.521 1.248 1.327 1.248h.016zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016a5.54 5.54 0 0 1 .016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225h2.4z" />
      </svg>
    ),
  },
];


// Contact view details.
const PHONE = "+49 1590 544 6464";
const EMAIL = "mohibali2017@gmail.com";

// Copies text, with a fallback for browsers or non-secure origins (e.g. testing on a
// phone over the LAN) where the async Clipboard API isn't available.
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
}

const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="6" y="2.5" width="12" height="19" rx="2.6" />
    <path d="M10.5 18h3" />
  </svg>
);
// Gmail "M" in its own colours (Mohib's supplied icon), since the address is Gmail.
const GmailIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M1.63636 21.0045H5.45455V11.7318L0 7.64087V19.3681C0 20.2736 0.733636 21.0045 1.63636 21.0045Z" fill="#4285F4" />
    <path d="M18.5459 21.0045H22.3641C23.2695 21.0045 24.0004 20.2709 24.0004 19.3681V7.64087L18.5459 11.7318" fill="#34A853" />
    <path d="M18.5459 4.64101V11.7319L24.0004 7.64101V5.45919C24.0004 3.43555 21.6904 2.28191 20.0732 3.49555" fill="#FBBC04" />
    <path d="M5.4541 11.7318V4.64087L11.9996 9.54996L18.545 4.64087V11.7318L11.9996 16.6409" fill="#EA4335" />
    <path d="M0 5.45919V7.64101L5.45455 11.7319V4.64101L3.92727 3.49555C2.30727 2.28191 0 3.43555 0 5.45919" fill="#C5221F" />
  </svg>
);

type View = "hero" | "about" | "contact";

export default function MohibPage() {
  // View and the view we arrived FROM, held together in one state object so they always
  // change in the same commit. With only Home and About today, About is only ever entered
  // from Home, so `from` is dormant — it is kept because it is what lets a section below
  // About time its handover differently from Home (data-from on the stage). Kept as one
  // object rather than two useStates so `from` can never update a render late: a
  // data-from that changed mid-transition would re-target the running transition.
  const [nav, setNav] = useState<{ view: View; from: View }>({ view: "hero", from: "hero" });
  const { view } = nav;
  const setView = useCallback((next: View) => {
    setNav((n) => (n.view === next ? n : { view: next, from: n.view }));
  }, []);
  // Within "about": 'intro' = centered typewriter alone, 'final' = portrait + bio fade in.
  const [phase, setPhase] = useState<"intro" | "final">("intro");
  const [typed, setTyped] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  // One-way latch: flips true the first time the visitor leaves Home and never goes
  // back. The intro animates translate/scale, which compose with the `transform` the
  // view morphs use, so an intro still in flight when someone scrolls would drag the
  // morph off its mark. This lets the CSS settle the intro for good — and because it's
  // one-way, returning Home doesn't re-arm (and so doesn't replay) it.
  const [introDone, setIntroDone] = useState(false);
  // Which contact pill was just copied (shows "Copied" for a moment).
  const [copied, setCopied] = useState<"phone" | "email" | null>(null);
  const copiedTimer = useRef<number | undefined>(undefined);
  const copy = useCallback(async (which: "phone" | "email") => {
    await copyText(which === "phone" ? PHONE : EMAIL);
    setCopied(which);
    window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopied(null), 1600);
  }, []);
  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);
  const rootRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  // The travelling portrait (hero copy) and its invisible landing-slot twin.
  const photoRef = useRef<HTMLImageElement>(null);
  const slotRef = useRef<HTMLImageElement>(null);
  // Landing slot for the portrait on Contact (bottom-left, above the pills).
  const contactSlotRef = useRef<HTMLImageElement>(null);

  // Vertical section stack. +1 = down (Hero→About→Contact), -1 = up.
  const goSection = useCallback((dir: 1 | -1) => {
    setNav((n) => {
      const order = ["hero", "about", "contact"] as const;
      const ni = Math.min(Math.max(order.indexOf(n.view) + dir, 0), order.length - 1);
      const next = order[ni];
      return next === n.view ? n : { view: next, from: n.view };
    });
  }, []);

  // Gates the wheel handler below (and the mobile layout branches in the CSS).
  useEffect(() => {
    const mqMobile = window.matchMedia("(max-width: 760px)");
    const upd = () => setIsMobile(mqMobile.matches);
    upd();
    mqMobile.addEventListener("change", upd);
    return () => mqMobile.removeEventListener("change", upd);
  }, []);


  // Wheel steps through Home, About and Contact (the stage is fixed). Desktop/tablet only,
  // debounced. Phones use the swipe handler below.
  useEffect(() => {
    if (isMobile) return;
    let lock = false;
    const onWheel = (e: WheelEvent) => {
      if (lock || Math.abs(e.deltaY) < 12) return;
      goSection(e.deltaY > 0 ? 1 : -1);
      lock = true;
      window.setTimeout(() => (lock = false), 750);
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => window.removeEventListener("wheel", onWheel);
  }, [isMobile, goSection]);

  // Touch screens (phones AND tablets, e.g. an iPad in landscape is wider than the
  // phone breakpoint): a vertical swipe steps through the same stack the wheel
  // does. Mice and trackpads never fire touch events, so this is safe everywhere.
  useEffect(() => {
    let y0: number | null = null;
    const onStart = (e: TouchEvent) => {
      y0 = e.touches[0]?.clientY ?? null;
    };
    const onEnd = (e: TouchEvent) => {
      if (y0 === null) return;
      const dy = y0 - (e.changedTouches[0]?.clientY ?? y0);
      y0 = null;
      if (Math.abs(dy) > 50) goSection(dy > 0 ? 1 : -1);
    };
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchend", onEnd);
    };
  }, [goSection]);

  // Sequence: arriving at About from Home, the hero photo travels up and the heading
  // types itself out centred; when typing finishes we flip to 'final' (the portrait's
  // 16px settle + the bio fading in). Arriving from anywhere else (only possible once a
  // section sits below About) skips straight to the finished state.
  useEffect(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    // Deliberately NO reset on the way out. Clearing `typed` here dropped revealCount to
    // 0, which put the whole heading into .untyped — `color: transparent` — so it blinked
    // out the instant the view changed, while the cutout and bio were still rising. The
    // text is re-armed on the way IN instead, so leaving keeps it and it rides the stack.
    if (view !== "about") return;
    // Only type when we arrived from Home; arriving back from below would show it complete.
    if (nav.from !== "hero") {
      setTyped(HEADING);
      setPhase("final");
      return;
    }
    setTyped("");
    setPhase("intro");
    const text = HEADING;
    let i = 0;
    const type = () => {
      i += 1;
      setTyped(text.slice(0, i));
      if (i < text.length) {
        timers.current.push(window.setTimeout(type, 26));
      } else {
        timers.current.push(window.setTimeout(() => setPhase("final"), 550));
      }
    };
    // Delay the start so the photo finishes dropping away first.
    timers.current.push(window.setTimeout(type, 720));
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
    // Runs on view changes only. `phase` is deliberately not a dep — it used to be, which
    // is why this needed a `phase !== "intro"` guard to stop it re-arming mid-sequence.
  }, [view, nav.from]);

  // First departure from Home retires the intro (see introDone).
  useEffect(() => {
    if (view !== "hero") setIntroDone(true);
  }, [view]);

  // ---- Portrait morph (Home ⇄ About) --------------------------------------
  // ONE portrait travels between its hero spot (bottom, large) and the About
  // slot (above the heading, small) — it never fades out with a second copy
  // fading in. The visible traveller is the hero <img> (.photo); an invisible
  // twin (.slotPhoto) reserves the exact landing slot inside the centered
  // column so the heading still types in its final spot. The two live in
  // different layout systems (absolute vs. flex-centered) and their size ratio
  // can't be expressed in CSS, so measure both and store the precise
  // shrink-and-translate as --about-transform (origin: top-left).
  const computeMorph = useCallback(() => {
    const photo = photoRef.current;
    const slot = slotRef.current;
    if (!photo || !slot) return;
    const hw = photo.offsetWidth;
    if (!hw) return; // not laid out yet
    // Measure every rect against the stage itself, not the screen. On iPhone
    // Safari the fixed stage can sit offset from the viewport while the toolbar
    // moves, and offsetLeft/Top (the photo's base) are stage-relative.
    const frame = (photo.offsetParent as HTMLElement | null)?.getBoundingClientRect();
    const fx = frame?.left ?? 0, fy = frame?.top ?? 0;
    const r = slot.getBoundingClientRect();
    // Measure the slot's RESTING position: if .aboutStack is ever mid-transform,
    // subtract it, so a recompute fired mid-animation can't store a displaced
    // landing point (which would make the photo fly off-screen).
    const stack = slot.parentElement;
    let sx = 0, sy = 0;
    if (stack) {
      const tf = getComputedStyle(stack).transform;
      if (tf && tf !== "none") {
        const m = new DOMMatrixReadOnly(tf);
        sx = m.m41;
        sy = m.m42;
      }
    }
    const dx = r.left - fx - sx - photo.offsetLeft;
    const dy = r.top - fy - sy - photo.offsetTop;
    photo.style.setProperty(
      "--about-transform",
      `translate(${dx}px, ${dy}px) scale(${r.width / hw})`
    );
    // Settled variant: the same landing 16px narrower, shrunk about its centre so
    // it eases down in place rather than drifting toward the transform origin
    // (top-left). Used once the bio has finished appearing.
    const hh = photo.offsetHeight;
    const settledW = Math.max(0, r.width - SETTLE_PX);
    const shrinkY = hh * (r.width / hw - settledW / hw);
    photo.style.setProperty(
      "--about-transform-settled",
      `translate(${dx + SETTLE_PX / 2}px, ${dy + shrinkY / 2}px) scale(${settledW / hw})`
    );
    // Contact: same idea, landing on the slot above the contact pills. Its block never
    // carries a transform (only the pills animate), so its rect is already at rest.
    const cs = contactSlotRef.current;
    if (cs && cs.offsetWidth) {
      const c = cs.getBoundingClientRect();
      photo.style.setProperty(
        "--contact-transform",
        `translate(${c.left - fx - photo.offsetLeft}px, ${c.top - fy - photo.offsetTop}px) scale(${c.width / hw})`
      );
    }
  }, []);

  useEffect(() => {
    computeMorph();
    window.addEventListener("resize", computeMorph);
    // iPhone Safari can change the page height (toolbar showing or hiding)
    // without a window resize event, which left the portrait landing ~70px off
    // its slot. Watch the stage and the About column directly instead.
    const ro = new ResizeObserver(() => computeMorph());
    const photo = photoRef.current;
    const stage = photo?.offsetParent;
    if (stage) ro.observe(stage);
    if (slotRef.current?.parentElement) ro.observe(slotRef.current.parentElement);
    window.visualViewport?.addEventListener("resize", computeMorph);
    // The heading height (hence the landing slot) settles once the webfont
    // loads, so recompute then too.
    document.fonts?.ready?.then(computeMorph);
    return () => {
      window.removeEventListener("resize", computeMorph);
      window.visualViewport?.removeEventListener("resize", computeMorph);
      ro.disconnect();
    };
  }, [computeMorph]);

  // Keep the landing exact across view/breakpoint changes.
  useEffect(() => {
    computeMorph();
  }, [view, isMobile, computeMorph]);

  // How many characters of the (always fully-laid-out) heading are revealed.
  const revealCount = phase === "final" ? HEADING.length : typed.length;

  return (
    <div className={styles.root} ref={rootRef}>
      <div
        className={styles.stage}
        data-view={view}
        data-from={nav.from}
        data-phase={phase}
        data-intro={introDone ? "done" : undefined}
      >
        {/* Wordmark — CSS-masked so it can be tinted. Returns Home. */}
        <button
          type="button"
          className={styles.name}
          onClick={() => setView("hero")}
          aria-label="Mohib Ali Altaf — home"
        />

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.contactBtn}
            onClick={() => setView("contact")}
            tabIndex={view === "contact" ? -1 : 0}
          >
            Contact
          </button>
        </div>

        {/* Travelling photo — the visible one on Home and About. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={photoRef} className={styles.photo} src="/mohib/portrait.png" alt="" aria-hidden="true" />

        {/* Tagline is also a masked SVG so it can pick up the active card's color. */}
        <span className={styles.tagline} role="img" aria-label="designer, photographer & poet" />

        <div className={styles.aboutStack}>
          {/* Invisible twin: reserves the landing slot; .photo lands on it. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={slotRef} className={styles.stackPhoto} src="/mohib/portrait.png" alt="" aria-hidden="true" />
          <h2 className={styles.heading} aria-label={HEADING_LABEL}>
            {/* Full text is always laid out so the centered lines never re-flow;
                the un-typed tail is transparent and revealed left-to-right. */}
            <span aria-hidden="true">
              {/* Revealed text is split at HEADING_SPLIT so the first part stays
                  white and the tail is pink — both still type left-to-right. */}
              {HEADING.slice(0, Math.min(revealCount, HEADING_SPLIT))}
              {revealCount > HEADING_SPLIT && (
                <span className={styles.headingAccent}>
                  {HEADING.slice(HEADING_SPLIT, revealCount)}
                </span>
              )}
              <span className={styles.untyped}>{HEADING.slice(revealCount)}</span>
            </span>
          </h2>
          <p className={styles.bio}>
            {BIO.map((part, i) =>
              typeof part === "string" ? (
                <span key={i}>{part}</span>
              ) : (
                <a
                  key={i}
                  href={part.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={view === "about" ? 0 : -1}
                >
                  {part.text}
                </a>
              )
            )}
          </p>
        </div>

        {/* Socials — bottom-left on About AND Contact (one pill that stays put; on
            Contact it grows to the pill height and the contact pills sit above it),
            mirroring the tagline in the opposite corner. Outside .aboutStack so it keeps the page's gutter rather than the
            centred column, and so it isn't carried off by the stack's exit. */}
        <div className={`${styles.socials} ${styles.segs}`}>
          {SOCIALS.map((s, i) => (
            <span key={i} className={styles.socialItem}>
              {i > 0 && <span className={styles.sep} />}
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                tabIndex={view === "about" || view === "contact" ? 0 : -1}
              >
                {s.icon}
              </a>
            </span>
          ))}
        </div>

        {/* Contact — the portrait lands on the hidden slot; phone and email follow. The
            socials pill (the same one About shows) joins them: in the row on desktop,
            under them on tablet and phone. Positions come from the --c* vars on .stage. */}
        <div className={styles.contact} inert={view !== "contact"}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={contactSlotRef} className={styles.contactPhoto} src="/mohib/portrait.png" alt="" aria-hidden="true" />
          {/* Click to copy. Both labels share one grid cell, so the pill keeps the
              width of the longer one and nothing in the row shifts on "Copied". */}
          <button
            type="button"
            className={`${styles.cPill} ${styles.cEmail}`}
            onClick={() => copy("email")}
            data-copied={copied === "email" || undefined}
            aria-label={`Copy email address ${EMAIL}`}
          >
            <GmailIcon />
            <span className={styles.cLabel} aria-hidden="true">
              <span>{EMAIL}</span>
              <span>Copied</span>
            </span>
          </button>
          <button
            type="button"
            className={`${styles.cPill} ${styles.cPhone}`}
            onClick={() => copy("phone")}
            data-copied={copied === "phone" || undefined}
            aria-label={`Copy phone number ${PHONE}`}
          >
            <PhoneIcon />
            <span className={styles.cLabel} aria-hidden="true">
              <span>{PHONE}</span>
              <span>Copied</span>
            </span>
          </button>
          {/* Announces the copy to screen readers. */}
          <span className={styles.srOnly} role="status" aria-live="polite">
            {copied === "phone" ? "Phone number copied" : copied === "email" ? "Email address copied" : ""}
          </span>
        </div>
      </div>

      <div className={styles.spacer} aria-hidden="true" />
    </div>
  );
}
