"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { useLanguage } from "@/context/LanguageContext";

interface HeroSplashProps {
  onDismiss: () => void;
}

export default function HeroSplash({ onDismiss }: HeroSplashProps) {
  const { t } = useLanguage();
  const [isExiting, setIsExiting] = useState(false);
  const [logoReady, setLogoReady] = useState(false);

  const dismiss = useCallback(() => {
    if (isExiting) return;
    setIsExiting(true);
    setTimeout(() => {
      onDismiss();
    }, 900);
  }, [isExiting, onDismiss]);

  useEffect(() => {
    const timer = setTimeout(() => setLogoReady(true), 150);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        dismiss();
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [dismiss]);

  useEffect(() => {
    const handleKeyDown = () => dismiss();
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [dismiss]);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center cursor-pointer select-none transition-all ${
        isExiting ? "splash-exit" : ""
      }`}
      onClick={dismiss}
      role="button"
      tabIndex={0}
      aria-label="Click to enter the site"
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

      <div className="absolute inset-0 bg-black/55 bg-gradient-to-b from-black/60 via-black/45 to-black/60 z-10" />

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(198,17,47,0.20)_0%,rgba(198,17,47,0.06)_40%,transparent_65%)] z-10 pointer-events-none" />

      <div
        className={`relative z-20 flex flex-col items-center justify-center px-6 transition-all duration-1000 ${
          logoReady ? "splash-logo-enter" : "opacity-0 scale-90"
        } ${isExiting ? "splash-logo-exit" : ""}`}
      >
        <div className="relative w-[280px] h-[280px] xs:w-[320px] xs:h-[320px] sm:w-[400px] sm:h-[400px] md:w-[460px] md:h-[460px] lg:w-[520px] lg:h-[520px] xl:w-[560px] xl:h-[560px] 2xl:w-[620px] 2xl:h-[620px] flex items-center justify-center drop-shadow-[0_0_80px_rgba(198,17,47,0.25)]">
          <Image
            src="/MainPageLogo.webp"
            alt="THE Mining Investment Event"
            fill
            priority
            className="object-contain drop-shadow-[0_8px_32px_rgba(0,0,0,0.6)]"
          />
        </div>

        <p className="mt-4 sm:mt-6 md:mt-8 text-white text-sm xs:text-base sm:text-lg md:text-xl lg:text-2xl font-bold tracking-[0.14em] sm:tracking-[0.20em] uppercase text-center max-w-3xl leading-relaxed drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
          {t(
            "hero-eyebrow",
            "Canada's Only Tier 1 Independent Global Mining Investment Conference"
          )}
        </p>

        <div className="mt-8 sm:mt-10 md:mt-12 flex flex-col items-center animate-pulse">
          <span className="text-white/60 text-xs sm:text-sm font-medium tracking-widest uppercase mb-2">
            {t("splash-enter", "Click anywhere to enter")}
          </span>
          <svg
            className="w-5 h-5 sm:w-6 sm:h-6 text-white/50"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19.5 8.25l-7.5 7.5-7.5-7.5"
            />
          </svg>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 w-full h-[2px] bg-[#C6112F] z-20" />
    </div>
  );
}

