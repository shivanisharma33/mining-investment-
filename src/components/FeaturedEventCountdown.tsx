"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import AnimatedHeading from "@/components/AnimatedHeading";

import QuickNavGrid from "@/components/QuickNavGrid";

export default function FeaturedEventCountdown() {
  const { t } = useLanguage();
  const [timeLeft, setTimeLeft] = useState({
    days: "300",
    hours: "20",
    minutes: "44",
    seconds: "36",
  });



  useEffect(() => {
    const targetDate = new Date("2027-06-03T09:00:00").getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference > 0) {
        const d = Math.floor(difference / (1000 * 60 * 60 * 24));
        const h = Math.floor(
          (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
        );
        const m = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((difference % (1000 * 60)) / 1000);

        setTimeLeft({
          days: String(d),
          hours: String(h).padStart(2, "0"),
          minutes: String(m).padStart(2, "0"),
          seconds: String(s).padStart(2, "0"),
        });


      } else {
        setTimeLeft({ days: "0", hours: "00", minutes: "00", seconds: "00" });
      }
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, []);

  const timerUnits = [
    { label: t("timer-days", "DAYS"), value: timeLeft.days },
    { label: t("timer-hrs", "HOURS"), value: timeLeft.hours },
    { label: t("timer-min", "MINUTES"), value: timeLeft.minutes },
    { label: t("timer-sec", "SECONDS"), value: timeLeft.seconds },
  ];

  return (
    <section className="relative w-full bg-[#141417] py-14 sm:py-16 md:py-20 overflow-hidden">
      <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6 md:px-8 text-center group">
        {/* Top Tag & Title */}
        <span className="heading-badge text-xs sm:text-sm font-extrabold uppercase mb-2 block transition-all duration-300 group-hover:tracking-[0.32em]">
          {t("feat-event-tag", "FEATURED EVENT")}
        </span>
        <AnimatedHeading
          text={t("countdown-subtitle", "Where Global Mining Leaders Connect")}
          className="text-2xl xs:text-3xl sm:text-4xl md:text-[46px] font-extrabold text-white tracking-tight leading-tight mb-5"
        />
        <div className="w-12 h-[2px] bg-[#C8102E] mx-auto mb-12 sm:mb-14" />

        {/* Countdown with COMING SOON watermark behind it */}
        <div className="relative mb-12 sm:mb-14">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0 pt-6">
            <span className="whitespace-nowrap text-[56px] sm:text-[110px] md:text-[140px] lg:text-[160px] font-black tracking-[0.04em] leading-none uppercase text-white/[0.04]">
              COMING SOON
            </span>
          </div>

          <div className="relative z-10 flex items-end justify-center gap-2 sm:gap-4 md:gap-5">
            {timerUnits.map((unit, i) => (
              <React.Fragment key={i}>
                <div className="flex flex-col items-center">
                  <span className="text-[9px] sm:text-[10px] font-medium tracking-[0.2em] text-neutral-300 uppercase mb-3">
                    {unit.label}
                  </span>
                  <div className="w-16 h-16 sm:w-24 sm:h-24 md:w-[104px] md:h-[104px] bg-[#C8102E] border-2 border-white/70 rounded-md flex items-center justify-center shadow-[0_6px_18px_rgba(0,0,0,0.35)]">
                    <span className="text-2xl sm:text-4xl md:text-5xl font-extrabold text-white tabular-nums">
                      {unit.value}
                    </span>
                  </div>
                </div>

                {/* Two-dot colon separator */}
                {i < timerUnits.length - 1 && (
                  <div className="flex flex-col items-center justify-center gap-2 sm:gap-3 h-16 sm:h-24 md:h-[104px]">
                    <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-[#C8102E]" />
                    <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-[#C8102E]" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* 8 Action Buttons Grid */}
        <QuickNavGrid />
      </div>
    </section>
  );
}
