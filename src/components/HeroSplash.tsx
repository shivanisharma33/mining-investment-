"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";
import { runCrumble } from "./splashCrumble";

export const SPLASH_SEEN_KEY = "tmie-splash-seen";
const HOLD_MS = 5000; // how long the intro stays up before it crumbles away
const FADE_FALLBACK_MS = 700; // reduced-motion / no-canvas exit
const WORD_START_S = 1.15; // first tagline word starts as the logo settles
const WORD_STEP_S = 0.12; // gap between consecutive words

/**
 * Full-screen intro shown when a visitor first lands on the home page.
 * Plain black screen with the white-ring (inverted) logo and the tagline. The
 * logo fades in and gently settles (no rotation), a sheen sweeps across it, and the
 * tagline words drop in one after another (see .splash-* rules in globals.css).
 * After ~5 seconds the screen cracks and crumbles away to reveal the home page. Click / scroll /
 * any key skips straight to the crumble. Shown once per browser session.
 *
 * Visitors who already saw it this session are hidden before paint by the
 * inline script in app/layout.tsx (adds `splash-seen` to <html>).
 */
export default function HeroSplash() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(true);
  const [hidden, setHidden] = useState(false); // DOM splash hidden, canvas takes over
  const [fading, setFading] = useState(false);
  const exitingRef = useRef(false);
  const cancelRef = useRef<(() => void) | null>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);

  // Remove the splash for good. Marking <html> keeps it hidden when the visitor
  // navigates away and back to the home page without a full reload (the inline
  // script in app/layout.tsx only runs on full page loads).
  const finish = useCallback(() => {
    document.documentElement.classList.add("splash-seen");
    setVisible(false);
  }, []);

  // Already seen this session: make sure <html> carries the marker, so the CSS
  // rule (.splash-seen .home-splash { display: none }) hides it and the effect
  // below never locks scroll or starts the timer.
  useEffect(() => {
    try {
      if (sessionStorage.getItem(SPLASH_SEEN_KEY)) {
        document.documentElement.classList.add("splash-seen");
      }
    } catch {
      /* storage unavailable */
    }
  }, []);

  const dismiss = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    try {
      sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
    } catch {
      /* storage unavailable — splash simply shows again next load */
    }
    document.body.style.overflow = "";

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fadeOut = () => {
      setFading(true);
      window.setTimeout(finish, FADE_FALLBACK_MS);
    };
    if (reduceMotion) return fadeOut();

    try {
      cancelRef.current = runCrumble({
        logo: logoWrapRef.current?.querySelector("img") ?? null,
        tagline: taglineRef.current,
        onReady: () => setHidden(true),
        onDone: finish,
      });
    } catch {
      fadeOut();
    }
  }, [finish]);

  useEffect(() => () => cancelRef.current?.(), []);

  // Lock page scroll while the splash is up; auto-dismiss after HOLD_MS.
  // Any scroll / swipe / key skips ahead.
  useEffect(() => {
    if (!visible || exitingRef.current) return;
    const html = document.documentElement;
    if (html.classList.contains("splash-seen")) return;

    window.scrollTo(0, 0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timer = window.setTimeout(dismiss, HOLD_MS);
    const onWheel = () => dismiss();
    const onTouchMove = () => dismiss();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Tab") return; // allow focusing the splash itself
      dismiss();
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      if (!exitingRef.current) document.body.style.overflow = prevOverflow;
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [visible, dismiss]);

  if (!visible) return null;

  const tagline = t(
    "hero-eyebrow",
    "Canada's Only Tier 1 Independent Global Mining Investment Conference"
  );

  return (
    <div
      className={`home-splash fixed inset-0 z-[100] flex flex-col items-center justify-center cursor-pointer select-none overflow-hidden bg-black ${
        fading ? "splash-exit" : ""
      }`}
      style={hidden ? { visibility: "hidden" } : undefined}
      onClick={dismiss}
      role="button"
      tabIndex={0}
      aria-label={t("splash-enter", "Click anywhere to enter")}
    >
      <div className="relative flex flex-col items-center justify-center px-6 w-full h-full">
        {/* Logo — as large as the screen allows, leaving room for the tagline */}
        <div
          ref={logoWrapRef}
          className="splash-logo-build relative aspect-square w-[min(70vw,calc(100svh-320px))] sm:w-[min(60vw,calc(100svh-360px))] lg:w-[min(50vw,calc(100svh-400px))]"
        >
          {/* White-ring version so the outer ring stays visible on black */}
          <Image
            src="/MainPageLogo-inverted.webp"
            alt="THE Mining Investment Event"
            fill
            priority
            sizes="(max-width: 640px) 88vw, 80vh"
            className="object-contain"
          />
          <span className="splash-sheen" aria-hidden="true" />
        </div>

        <p
          ref={taglineRef}
          aria-label={tagline}
          className="splash-tagline mt-5 sm:mt-7 text-white text-sm xs:text-base sm:text-xl md:text-2xl lg:text-[28px] font-bold tracking-[0.12em] sm:tracking-[0.18em] uppercase text-center max-w-5xl leading-snug"
        >
          {tagline.split(" ").map((word, i, words) => (
            <React.Fragment key={`${word}-${i}`}>
              <span
                className="splash-word"
                aria-hidden="true"
                style={{ animationDelay: `${WORD_START_S + i * WORD_STEP_S}s` }}
              >
                {word}
              </span>
              {i < words.length - 1 ? " " : null}
            </React.Fragment>
          ))}
        </p>
      </div>
    </div>
  );
}
