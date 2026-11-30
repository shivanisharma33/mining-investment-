"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import GetInTouchCTA from "@/components/GetInTouchCTA";
import Footer from "@/components/Footer";
import AgendaPdfViewer from "@/components/AgendaPdfViewer";
import SpeakersView from "@/components/SpeakersView";
import SponsorsView, { SponsorItem } from "@/components/SponsorsView";
import CompaniesView from "@/components/CompaniesView";
import type { CompanyItem } from "@/components/companiesData";
import { useLanguage } from "@/context/LanguageContext";
import { fetchCompaniesByYear } from "@/lib/companiesApi";
import { fetchPdfAgendaByYear, AgendaApiItem } from "@/lib/agendaApi";
import { fetchSponsorsByYear } from "@/lib/sponsorsApi";

const years = [2027, 2026, 2025, 2024, 2023, 2022];

export default function PastEdition2027Page() {
  const { lang } = useLanguage();
  const isFr = lang === "FR";
  const viewingEdition = 2027;

  // ═══════════════ API DATA STATES FOR 2027 ═══════════════
  const [companies, setCompanies] = useState<CompanyItem[]>([]);
  const [companiesLoading, setCompaniesLoading] = useState<boolean>(true);
  const [companiesError, setCompaniesError] = useState<string>("");

  const [agenda, setAgenda] = useState<AgendaApiItem | null>(null);
  const [agendaLoading, setAgendaLoading] = useState<boolean>(true);
  const [agendaError, setAgendaError] = useState<string>("");

  const [sponsors, setSponsors] = useState<SponsorItem[]>([]);
  const [sponsorsLoading, setSponsorsLoading] = useState<boolean>(true);
  const [sponsorsError, setSponsorsError] = useState<string>("");

  useEffect(() => {
    const controller = new AbortController();

    fetchCompaniesByYear(viewingEdition, controller.signal)
      .then((items) => {
        setCompanies(items);
        setCompaniesLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setCompaniesError(
          err instanceof Error ? err.message : "Unable to load companies"
        );
        setCompaniesLoading(false);
      });

    return () => controller.abort();
  }, [viewingEdition]);

  useEffect(() => {
    const controller = new AbortController();

    fetchPdfAgendaByYear(viewingEdition, controller.signal)
      .then((item) => {
        setAgenda(item);
        setAgendaLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setAgendaError(
          err instanceof Error ? err.message : "Unable to load agenda"
        );
        setAgendaLoading(false);
      });

    return () => controller.abort();
  }, [viewingEdition]);

  useEffect(() => {
    const controller = new AbortController();

    fetchSponsorsByYear(viewingEdition, controller.signal)
      .then((items) => {
        setSponsors(items);
        setSponsorsLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setSponsorsError(
          err instanceof Error ? err.message : "Unable to load sponsors"
        );
        setSponsorsLoading(false);
      });

    return () => controller.abort();
  }, [viewingEdition]);

  const sidebarTabs = [
    {
      id: "companies",
      label: isFr ? "Entreprises participantes" : "Participating Companies",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
    },
    {
      id: "agenda",
      label: isFr ? "Ordre du jour" : "Agenda",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      id: "speakers",
      label: isFr ? "Conférenciers" : "Speakers",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
    },
    {
      id: "sponsors",
      label: isFr ? "Médias & Partenaires" : "Media & Partners",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
        </svg>
      ),
    },
  ];

  const [activeTab, setActiveTab] = useState<string>("companies");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get("tab");
      if (tab && ["companies", "agenda", "speakers", "sponsors"].includes(tab)) {
        setActiveTab(tab);
      }
    }
  }, []);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-white text-neutral-900 font-sans antialiased overflow-x-hidden pt-28 sm:pt-32 md:pt-36 lg:pt-[152px] xl:pt-[160px]">
        <div className="w-full max-w-[96%] xl:max-w-[1650px] 2xl:max-w-[1800px] mx-auto px-2 sm:px-4 lg:px-6 py-4 sm:py-6">
          {/* Outer Container Card */}
          <div className="bg-white border border-neutral-200/90 rounded-2xl shadow-sm overflow-hidden mb-8">
            {/* Breadcrumb Header Bar */}
            <div className="px-4 sm:px-8 py-3.5 sm:py-4 border-b border-neutral-200/80 bg-white flex flex-wrap items-center justify-between gap-2">
              <nav className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[10px] xs:text-xs sm:text-sm font-bold tracking-wider text-neutral-500 uppercase">
                <Link href="/" className="hover:text-[#C6112F] transition-colors">
                  {isFr ? "ACCUEIL" : "HOME"}
                </Link>
                <span>&lt;</span>
                <Link
                  href="/past-editions"
                  className="hover:text-[#C6112F] transition-colors uppercase cursor-pointer"
                >
                  {isFr ? "ÉDITIONS PRÉCÉDENTES" : "PAST EDITIONS"}
                </Link>
                <span>&lt;</span>
                <span className="text-neutral-900 font-extrabold">{viewingEdition}</span>
              </nav>

              {/* Direct Year Switcher Pills */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 ml-auto">
                <Link
                  href="/past-editions"
                  className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-neutral-600 dark:text-neutral-300 hover:text-[#C6112F] hover:bg-neutral-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  &larr; {isFr ? "Toutes les éditions" : "All Editions"}
                </Link>
                {years.map((yr) => (
                  <Link
                    key={yr}
                    href={`/past-editions/${yr}`}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black tracking-wider transition-all ${
                      viewingEdition === yr
                        ? "bg-[#C6112F] text-white shadow-xs scale-105"
                        : "bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-zinc-200 hover:bg-[#C6112F]/10 hover:text-[#C6112F]"
                    }`}
                  >
                    {yr}
                  </Link>
                ))}
              </div>
            </div>

            {/* Mobile Pill Nav */}
            <div className="flex lg:hidden overflow-x-auto gap-2 p-4 bg-neutral-100 dark:bg-zinc-900 border-b border-neutral-200 dark:border-zinc-800 scrollbar-none">
              {sidebarTabs.map((tab) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${isSelected
                      ? "bg-[#C6112F] text-white shadow-xs"
                      : "bg-white dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-neutral-700 dark:text-zinc-200 hover:bg-neutral-100 dark:hover:bg-zinc-700"
                      }`}
                  >
                    <span className={isSelected ? "text-white" : "text-[#C6112F]"}>
                      {tab.icon}
                    </span>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Two-Column Grid: Left Sidebar & Right Detail Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[700px]">
              {/* ═══════════════ LEFT SIDEBAR (Desktop Only) ═══════════════ */}
              <div className="hidden lg:flex lg:col-span-3 border-r border-neutral-200/80 dark:border-zinc-800 bg-[#fdfefe] dark:bg-[#18181b] p-6 flex-col items-stretch">
                <div>
                  {/* Menu Item List */}
                  <div className="space-y-2 mb-6">
                    {sidebarTabs.map((tab) => {
                      const isSelected = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id)}
                          className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-lg text-xs sm:text-sm font-bold transition-all text-left cursor-pointer ${isSelected
                            ? "bg-[#FCDDE1] text-[#8A1224] dark:bg-[#C6112F]/20 dark:text-rose-300 border-l-4 border-[#C6112F] shadow-xs"
                            : "text-neutral-600 dark:text-zinc-300 hover:bg-neutral-100/90 dark:hover:bg-zinc-800 hover:text-neutral-900 dark:hover:text-white"
                            }`}
                        >
                          <span className={isSelected ? "text-[#C6112F] dark:text-[#C6112F]" : "text-neutral-500 dark:text-zinc-400"}>
                            {tab.icon}
                          </span>
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quick Links Card */}
                <div className="mt-2 bg-[#f8f9fa] dark:bg-[#121215] border border-neutral-300/80 dark:border-zinc-800 rounded-2xl p-6 text-left shadow-xs">
                  <h4 className="text-lg sm:text-xl font-extrabold text-[#C6112F] tracking-tight mb-6">
                    {isFr ? "LIENS RAPIDES" : "QUICK LINKS"}
                  </h4>
                  <div className="space-y-4 text-xs sm:text-sm font-medium text-neutral-700 dark:text-zinc-300">
                    <a
                      href="/register"
                      className="flex items-center justify-between hover:text-[#C6112F] dark:hover:text-[#C6112F] transition-colors pb-3 border-b border-[#F5C2C7] dark:border-zinc-800"
                    >
                      <span>{isFr ? "S'inscrire maintenant" : "Register Now"}</span>
                      <svg className="w-5 h-5 text-neutral-500 dark:text-zinc-400 hover:text-[#C6112F] stroke-current shrink-0 ml-2 transition-colors" fill="none" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>

                    <a
                      href="https://online.flippingbook.com/view/213558062/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between hover:text-[#C6112F] dark:hover:text-[#C6112F] transition-colors pb-3 border-b border-[#F5C2C7] dark:border-zinc-800"
                    >
                      <span>{isFr ? "Rapport Snapshot ↗" : "THE Snapshot Report ↗"}</span>
                      <svg className="w-5 h-5 text-neutral-500 dark:text-zinc-400 hover:text-[#C6112F] stroke-current shrink-0 ml-2 transition-colors" fill="none" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>

                    <a
                      href="mailto:jchoi@irinc.ca"
                      className="flex items-center justify-between hover:text-[#C6112F] dark:hover:text-[#C6112F] transition-colors pb-3 border-b border-[#F5C2C7] dark:border-zinc-800"
                    >
                      <span>{isFr ? "Nous contacter" : "Contact Us"}</span>
                      <svg className="w-5 h-5 text-neutral-500 dark:text-zinc-400 hover:text-[#C6112F] stroke-current shrink-0 ml-2 transition-colors" fill="none" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>

              {/* ═══════════════ RIGHT MAIN CONTENT AREA ═══════════════ */}
              <div className="lg:col-span-9 p-4 xs:p-6 sm:p-8 md:p-10 flex flex-col justify-between text-left bg-white dark:bg-[#18181b]">
                {activeTab === "agenda" ? (
                  <div>
                    <span className="text-[#C6112F] text-xs font-extrabold tracking-[0.25em] uppercase mb-2 block">
                      {isFr ? `ÉDITION ${viewingEdition}` : `${viewingEdition} EDITION`}
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111827] dark:text-white tracking-tight mb-3">
                      {isFr ? "Ordre du jour de la conférence" : "Conference Agenda"}
                    </h1>
                    <p className="text-neutral-600 dark:text-zinc-300 text-sm sm:text-base font-medium leading-relaxed max-w-[720px] mb-8">
                      {isFr
                        ? `Consultez ou téléchargez l'ordre du jour officiel de la conférence ${viewingEdition}.`
                        : `View or download the official conference agenda for THE Event ${viewingEdition}.`}
                    </p>

                    {agendaLoading ? (
                      <div className="rounded-3xl border border-neutral-200 dark:border-zinc-800 bg-white dark:bg-[#141824] p-12 text-center flex flex-col items-center justify-center min-h-[300px]">
                        <span className="w-10 h-10 rounded-full border-3 border-neutral-200 dark:border-zinc-700 border-t-[#C6112F] animate-spin mb-4" />
                        <p className="text-sm font-bold text-neutral-500 dark:text-zinc-400 uppercase tracking-wider">
                          {isFr ? "Chargement de l'ordre du jour…" : "Loading agenda…"}
                        </p>
                      </div>
                    ) : agenda?.pdfUrl ? (
                      <AgendaPdfViewer
                        pdfUrl={agenda.pdfUrl}
                        year={viewingEdition}
                        title={agenda?.title || `Conference Agenda ${viewingEdition}`}
                        remote={true}
                        hideHeader={true}
                      />
                    ) : (
                      <div className="rounded-2xl border border-neutral-200/90 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 p-8 text-center">
                        <p className="text-sm font-bold text-neutral-600 dark:text-zinc-400">
                          {isFr ? "PDF de l'ordre du jour bientôt disponible." : "PDF Agenda Coming Soon."}
                        </p>
                      </div>
                    )}
                  </div>
                ) : activeTab === "speakers" ? (
                  <div>
                    <span className="text-[#C6112F] text-xs font-extrabold tracking-[0.25em] uppercase mb-2 block">
                      {isFr ? `ÉDITION ${viewingEdition}` : `${viewingEdition} EDITION`}
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111827] dark:text-white tracking-tight mb-3">
                      {isFr ? "Conférenciers vedettes" : "Featured Speakers"}
                    </h1>
                    <p className="text-neutral-600 dark:text-zinc-300 text-sm sm:text-base font-medium leading-relaxed max-w-[700px] mb-8">
                      {isFr
                        ? "Rencontrez les leaders de l'industrie, les experts exécutifs et les visionnaires qui ont partagé leurs perspectives lors de cette édition."
                        : "Meet the industry leaders, executive experts and visionaries who shared insights at this edition."}
                    </p>
                    <SpeakersView year={viewingEdition} />
                  </div>
                ) : activeTab === "sponsors" ? (
                  <div>
                    <span className="text-[#C6112F] text-xs font-extrabold tracking-[0.25em] uppercase mb-2 block">
                      {isFr ? `ÉDITION ${viewingEdition}` : `${viewingEdition} EDITION`}
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111827] dark:text-white tracking-tight mb-3">
                      {isFr ? "Sponsors & Partenaires Médias" : "Sponsors & Media Partners"}
                    </h1>
                    <p className="text-neutral-600 dark:text-zinc-300 text-sm sm:text-base font-medium leading-relaxed max-w-[700px] mb-8">
                      {isFr
                        ? "Nous remercions nos généreux commanditaires et partenaires médias pour leur soutien précieux lors de cet événement."
                        : "We thank our generous sponsors and media partners for their essential support during this event."}
                    </p>
                    <SponsorsView
                      year={viewingEdition}
                      sponsors={sponsors}
                    />
                  </div>
                ) : (
                  <div>
                    <span className="text-[#C6112F] text-xs font-extrabold tracking-[0.25em] uppercase mb-2 block">
                      {isFr ? `ÉDITION ${viewingEdition}` : `${viewingEdition} EDITION`}
                    </span>
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111827] dark:text-white tracking-tight mb-8">
                      {isFr ? "Entreprises participantes" : "Participating Companies"}
                    </h1>
                    <CompaniesView
                      initialYear={viewingEdition}
                      apiCompanies={companies}
                      apiYear={viewingEdition}
                      apiLoading={companiesLoading}
                      apiError={companiesError}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ═══════════════ BOTTOM RED PAST EDITION YEAR SWITCHER BAR ═══════════════ */}
          <div className="w-full bg-[#C6112F] py-4 px-6 sm:px-12 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-md text-white rounded-2xl">
            <span className="text-base sm:text-lg font-extrabold tracking-widest uppercase text-white">
              {isFr ? "ÉDITIONS PRÉCÉDENTES" : "PAST EDITION"}
            </span>

            <div className="flex items-center gap-6 sm:gap-12 md:gap-16">
              {years.map((year) => {
                const isSelected = viewingEdition === year;
                if (isSelected) {
                  return (
                    <span
                      key={year}
                      className="bg-white text-[#C6112F] px-6 py-2 rounded-lg shadow-md font-extrabold scale-105 text-base sm:text-lg"
                    >
                      {year}
                    </span>
                  );
                }
                return (
                  <Link
                    key={year}
                    href={`/past-editions/${year}`}
                    className="text-white opacity-95 hover:opacity-100 px-3 py-2 text-base sm:text-lg font-bold transition-all duration-200"
                  >
                    {year}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        <GetInTouchCTA />
        <Footer />
      </main>
    </>
  );
}
