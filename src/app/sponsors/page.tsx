"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import GetInTouchCTA from "@/components/GetInTouchCTA";
import Footer from "@/components/Footer";
import SponsorsView, { SponsorItem } from "@/components/SponsorsView";
import { useLanguage } from "@/context/LanguageContext";
import { fetchSponsorsByYear } from "@/lib/sponsorsApi";

const SPONSORS_YEAR = 2027;

export default function SponsorsPage() {
  const { t, lang } = useLanguage();
  const isFr = lang === "FR";
  const [sponsors, setSponsors] = useState<SponsorItem[]>([]);
  const [sponsorsError, setSponsorsError] = useState<string>("");
  const [sponsorsLoading, setSponsorsLoading] = useState<boolean>(true);

  useEffect(() => {
    const controller = new AbortController();

    fetchSponsorsByYear(SPONSORS_YEAR, controller.signal)
      .then((items) => {
        setSponsors(items);
        setSponsorsLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setSponsorsError(
          err instanceof Error ? err.message : "Unable to load Media & Partners."
        );
        setSponsorsLoading(false);
      });

    return () => controller.abort();
  }, []);

  return (
    <>
      <Navbar />
      <main className="flex flex-col flex-grow w-full bg-white dark:bg-[#090d16] text-neutral-900 dark:text-slate-100 transition-colors duration-300">
        {/* ═══════ HERO ═══════ */}
        <section className="relative w-full bg-[#0f1117] overflow-hidden">
          <div className="absolute bottom-0 left-0 w-full h-[1.5px] bg-[#C6112F] rounded-full z-20" />
          <div
            className="absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#C6112F]/20 via-transparent to-transparent" />
          <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6 md:px-8 pt-28 sm:pt-32 md:pt-36 lg:pt-[152px] xl:pt-[160px] pb-10 sm:pb-12 md:pb-14">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-neutral-400 mb-6">
              <a href="/" className="hover:text-white transition-colors">
                {t("nav-home", "Home")}
              </a>
              <span className="text-[#C6112F]">›</span>
              <span className="text-neutral-400">Event</span>
              <span className="text-[#C6112F]">›</span>
              <span className="text-white font-semibold">
                {isFr ? "Commanditaires & Partenaires 2027" : "THE Event 2027 Sponsors & Partners"}
              </span>
            </div>
            <span className="text-[#C6112F] text-xs sm:text-sm font-extrabold tracking-[0.25em] uppercase block mb-3">
              2027 GLOBAL MINING LEADERSHIP & SPONSORS
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white tracking-tight leading-none uppercase">
              {isFr ? "Nos" : "Our"} <span className="text-[#C6112F]">{isFr ? "Commanditaires & Partenaires 2027" : "Sponsors & Partners 2027"}</span>
            </h1>
            <div className="w-20 h-[3.5px] bg-[#C6112F] mt-6 rounded-full" />
          </div>
        </section>

        {/* ═══════ SPONSORS VIEW CONTENT ═══════ */}
        <section className="relative w-full py-12 sm:py-14 md:py-16">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 md:px-8">
            <span className="text-[#C6112F] text-xs font-bold tracking-[0.25em] uppercase mb-2 block">
              SUPPORT & INDUSTRY PARTNERSHIPS 2027
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#1a1f2c] dark:text-white tracking-tight mb-3">
              THE Event 2027 {isFr ? "Commanditaires & Partenaires" : "Sponsors & Partners"}
            </h2>
            <div className="w-16 h-[3px] bg-[#C6112F] rounded-full mb-4" />
            <p className="text-neutral-600 dark:text-zinc-300 text-sm sm:text-base leading-relaxed max-w-[720px] mb-10">
              {isFr
                ? "Nous remercions nos commanditaires et partenaires de classe mondiale pour leur soutien généreux afin de faire de THE Mining Investment Event une plateforme mondiale de premier plan pour la collaboration, l'innovation et la croissance durable des capitaux."
                : "We thank our world-class sponsors and partners for their generous support in making THE Mining Investment Event a premier global platform for collaboration, innovation and sustainable capital growth."}
            </p>

            {/* Shared Sponsors Component */}
            {sponsorsLoading ? (
              <div className="rounded-2xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-[#141824] p-12 flex flex-col items-center justify-center gap-3">
                <span className="w-8 h-8 rounded-full border-2 border-neutral-200 dark:border-zinc-700 border-t-[#C6112F] animate-spin" />
                <span className="text-sm font-bold text-neutral-600 dark:text-zinc-300">
                  {isFr ? "Chargement des commanditaires…" : "Loading Sponsors..."}
                </span>
              </div>
            ) : sponsorsError ? (
              <div className="rounded-2xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-[#141824] p-10 text-center">
                <p className="font-extrabold text-sm text-neutral-800 dark:text-white mb-1">
                  {isFr ? "Impossible de charger les médias & partenaires." : "Unable to load Media & Partners."}
                </p>
                <p className="text-xs text-neutral-500 dark:text-zinc-400">{sponsorsError}</p>
              </div>
            ) : sponsors.length === 0 ? (
              <div className="rounded-2xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-[#141824] p-10 text-center">
                <p className="font-extrabold text-sm text-neutral-800 dark:text-white">
                  {isFr ? "Aucun média ou partenaire trouvé." : "No Media & Partners found."}
                </p>
              </div>
            ) : (
              <SponsorsView year={SPONSORS_YEAR} sponsors={sponsors} />
            )}
          </div>
        </section>

        <GetInTouchCTA />
        <Footer />
      </main>
    </>
  );
}
