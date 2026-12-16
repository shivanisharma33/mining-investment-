"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";

export const SPLASH_SEEN_KEY = "tmie-splash-seen";
const HOLD_MS = 5000; // how long the intro stays up before it fades away
const FADE_MS = 1100; // exit fade length; keep in step with .splash-exit in globals.css
const WORD_START_S = 1.15; // first tagline word starts as the logo settles
const WORD_STEP_S = 0.12; // gap between consecutive words

/**
 * Full-screen intro shown when a visitor first lands on the home page.
 * Blurred, lightly darkened view of the home page behind the white-ring logo and the tagline. The
 * logo fades in and gently settles (no rotation), a sheen sweeps across it, and the
 * tagline words drop in one after another (see .splash-* rules in globals.css).
 * After ~5 seconds the intro fades out to reveal the home page. Click / scroll /
 * any key skips straight to the fade. Shown once per browser session.
 *
 * Visitors who already saw it this session are hidden before paint by the
 * inline script in app/layout.tsx (adds `splash-seen` to <html>).
 */
export default function HeroSplash() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const exitingRef = useRef(false);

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

    setFading(true);
    window.setTimeout(finish, FADE_MS);
  }, [finish]);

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
      className={`home-splash fixed inset-0 z-[100] flex flex-col items-center justify-center cursor-pointer select-none overflow-hidden bg-black/40 backdrop-blur-xl ${
        fading ? "splash-exit" : ""
      }`}
      onClick={dismiss}
      role="button"
      tabIndex={0}
      aria-label={t("splash-enter", "Click anywhere to enter")}
    >
      <div className="relative flex flex-col items-center justify-center px-6 w-full h-full">
        {/* Logo — as large as the screen allows, leaving room for the tagline */}
        <div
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
