"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";

export const SPLASH_SEEN_KEY = "tmie-splash-seen";
const EXIT_DURATION_MS = 1100;

/**
 * Full-screen intro shown when a visitor first lands on the home page.
 * Video plays in the background, the logo sits front-and-centre with the
 * tagline underneath. Click / scroll / any key "melts" it away to reveal
 * the regular home page. Shown once per browser session.
 *
 * Visitors who already saw it this session are hidden before paint by the
 * inline script in app/layout.tsx (adds `splash-seen` to <html>).
 */
export default function HeroSplash() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(true);
  const [isExiting, setIsExiting] = useState(false);
  const exitingRef = useRef(false);

  const dismiss = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    setIsExiting(true);
    try {
      sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
    } catch {
      /* storage unavailable — splash simply shows again next load */
    }
    window.setTimeout(() => setVisible(false), EXIT_DURATION_MS);
  }, []);

  // Lock page scroll while the splash is up; any scroll / swipe / key dismisses it.
  useEffect(() => {
    if (!visible) return;
    const html = document.documentElement;
    if (html.classList.contains("splash-seen")) return;

    window.scrollTo(0, 0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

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
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [visible, dismiss]);

  if (!visible) return null;

  return (
    <div
      className={`home-splash fixed inset-0 z-[100] flex flex-col items-center justify-center cursor-pointer select-none overflow-hidden bg-black ${
        isExiting ? "splash-exit" : ""
      }`}
      onClick={dismiss}
      role="button"
      tabIndex={0}
      aria-label={t("splash-enter", "Click anywhere to enter")}
    >
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src="/fwdboardmemberphotos/hero-bg.mp4" type="video/mp4" />
      </video>

      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/45 to-black/65 z-10" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(198,17,47,0.22)_0%,rgba(198,17,47,0.06)_40%,transparent_65%)] z-10 pointer-events-none" />

      <div
        className={`relative z-20 flex flex-col items-center justify-center px-6 w-full h-full ${
          isExiting ? "splash-logo-exit" : "splash-logo-enter"
        }`}
      >
        {/* Logo — as large as the screen allows, leaving room for the tagline */}
        <div className="relative aspect-square w-[min(88vw,calc(100svh-260px))] sm:w-[min(80vw,calc(100svh-280px))] lg:w-[min(70vw,calc(100svh-300px))] drop-shadow-[0_0_90px_rgba(198,17,47,0.3)]">
          <Image
            src="/MainPageLogo.webp"
            alt="THE Mining Investment Event"
            fill
            priority
            sizes="(max-width: 640px) 88vw, 80vh"
            className="object-contain drop-shadow-[0_10px_40px_rgba(0,0,0,0.65)]"
          />
        </div>

        <p className="splash-tagline mt-5 sm:mt-7 text-white text-sm xs:text-base sm:text-xl md:text-2xl lg:text-[28px] font-bold tracking-[0.12em] sm:tracking-[0.18em] uppercase text-center max-w-5xl leading-snug drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
          {t(
            "hero-eyebrow",
            "Canada's Only Tier 1 Independent Global Mining Investment Conference"
          )}
        </p>
      </div>

      {/* Enter hint */}
      <div
        className={`absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center transition-opacity duration-500 ${
          isExiting ? "opacity-0" : "splash-hint"
        }`}
      >
        <span className="text-white/70 text-[11px] sm:text-xs font-semibold tracking-[0.25em] uppercase mb-1.5">
          {t("splash-enter", "Click anywhere to enter")}
        </span>
        <svg
          className="w-5 h-5 text-white/60 animate-bounce"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </div>

      <div className="absolute bottom-0 left-0 w-full h-[2px] bg-[#C6112F] z-20" />
    </div>
  );
}
