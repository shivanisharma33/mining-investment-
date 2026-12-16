"use client";

import React from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useLanguage } from "@/context/LanguageContext";

/* IMW website.
   External URLs open in a new tab. */
const IMW_URL = "https://mining-international-weekly.vercel.app/";
const IMW_IS_EXTERNAL = IMW_URL.startsWith("http");

/* ───────── Quick Facts Data ───────── */
const quickFacts = [
  "Canada’s Only Tier 1 Global Mining Investment Conference©",
  "Held annually in Québec City, Canada",
  "200+ participating mining companies",
  "Invitation only — walk-ins not accepted",
  "Independently sponsored by various financial and industry groups as well as domestic and international governments",
  "1,400+ participants including issuers, investors and governments",
];

const quickFactsFr = [
  "La seule conférence mondiale de niveau 1 sur l'investissement minier au Canada©",
  "Se tient annuellement à Québec, Canada",
  "200+ sociétés minières participantes",
  "Sur invitation uniquement — les visiteurs sans invitation ne sont pas acceptés",
  "Parrainée indépendamment par divers groupes financiers et industriels ainsi que des gouvernements nationaux et internationaux",
  "1 400+ participants, y compris émetteurs, investisseurs et gouvernements",
];

export default function AboutPage() {
  const { t, lang } = useLanguage();
  const isFr = lang === "FR";

  const facts = isFr ? quickFactsFr : quickFacts;

  return (
    <>
      <Navbar />
      <main className="flex flex-col flex-grow w-full">
        {/* ═══════════════ SECTION 1: HERO BANNER ═══════════════ */}
        <section className="relative w-full bg-[#0f1117] overflow-hidden">
          {/* Grid pattern overlay */}
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />
          {/* Gradient wash */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#C6112F]/15 via-transparent to-transparent" />

          <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6 md:px-8 pt-28 sm:pt-32 md:pt-36 lg:pt-[152px] xl:pt-[160px] pb-10 sm:pb-12 md:pb-14">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-neutral-400 mb-6">
              <a href="/" className="hover:text-white transition-colors">
                {t("nav-home", "Home")}
              </a>
              <span className="text-[#C6112F]">›</span>
              <span className="text-neutral-500">{t("nav-about", "About")}</span>
              <span className="text-[#C6112F]">›</span>
              <span className="text-white">{t("about-breadcrumb-event", "About THE Event")}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white tracking-tight leading-none">
              {t("about-hero-title-1", "About")}{" "}
              <span className="text-[#C6112F]">{t("about-hero-title-2", "THE Event")}</span>
            </h1>

            {/* Accent line */}
            <div className="w-20 h-[3px] bg-[#C6112F] rounded-full mt-6" />
          </div>
        </section>

        {/* ═══════════════ SECTION 2: ABOUT LEAD + SIDEBAR ═══════════════ */}
        <section className="relative w-full bg-white dark:bg-[#09090b] py-12 sm:py-14 md:py-16 overflow-hidden transition-colors duration-300">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 md:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-12 lg:gap-16">
              {/* Left Column: Lead Content */}
              <div className="flex flex-col">
                <p className="text-base sm:text-lg md:text-xl font-normal text-neutral-800 dark:text-zinc-200 leading-relaxed mb-6">
                  {isFr ? (
                    <>
                      <strong className="font-extrabold text-neutral-900 dark:text-white">
                        THE Mining Investment Event—La seule conférence mondiale indépendante de niveau 1 sur l&apos;investissement minier au Canada© se tient annuellement à Québec, Canada.
                      </strong>{" "}
                      Il est détenu et associé de manière indépendante pour faciliter les réunions privées entre les sociétés minières, les investisseurs internationaux et diverses autorités minières et gouvernementales. La conférence offre une plate-forme pour entendre certains des leaders d&apos;opinion les plus influents du secteur. THE Event s&apos;engage à promouvoir la diversité, l&apos;égalité et la durabilité dans l&apos;industrie minière par l&apos;éducation et l&apos;innovation, soutenue par son programme unique de partenariat étudiant et l&apos;initiative THE SHE-Co.
                    </>
                  ) : (
                    <>
                      <strong className="font-extrabold text-neutral-900 dark:text-white">
                        THE Mining Investment Event—Canada’s Only Independent Tier 1 Global Mining Investment Conference© is held annually in Québec City, Canada.
                      </strong>{" "}
                      It is independently owned and partnered to facilitate privately arranged meetings among mining companies, international investors and various mining and government authorities. The conference provides a platform to hear from some of the most influential thought leaders in the sector. THE Event is committed to promoting diversity, equality and sustainability in the mining industry through education and innovation, supported by its unique Student Partnership Program and THE SHE-Co Initiative.
                    </>
                  )}
                </p>

                <p className="text-base sm:text-lg md:text-xl font-semibold text-neutral-800 dark:text-zinc-200 leading-relaxed mb-8">
                  {t(
                    "about-body-2",
                    "THE Event is a founding member of International Mining Week (“IMW”), also taking place in Quebec City. IMW promotes other industry-focused conferences and activities that unite global mining companies, related businesses, supply chain experts, investors and government officials in one location for discussions and collaborative meetings across the industry."
                  )}
                  {" "}
                  <a
                    href={IMW_URL}
                    {...(IMW_IS_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#C6112F] hover:text-[#a80d26] dark:text-[#ff6b81] dark:hover:text-white uppercase tracking-wider transition-colors ml-1"
                  >
                    <span>{isFr ? "Visiter le site de l'IMW →" : "Visit IMW Website →"}</span>
                  </a>
                </p>

                {/* Quote Section Right Below */}
                <blockquote className="relative pl-6 sm:pl-8 border-l-4 border-[#C6112F] bg-[#fff5f6] dark:bg-[#18181b] rounded-r-2xl p-6 sm:p-8 my-4 mb-10 shadow-sm border border-neutral-200/60 dark:border-zinc-800 transition-colors">
                  <p className="text-base sm:text-lg md:text-xl font-bold italic text-neutral-900 dark:text-white leading-relaxed mb-3">
                    “Some of the most important conversations around mining are happening at THE Mining Investment Event in Canada, where government, supply chains, Indigenous communities, investors and companies can have meaningful discussions in private.”
                  </p>
                  <cite className="text-xs sm:text-sm font-black text-[#C6112F] dark:text-[#ff4d6d] uppercase tracking-wider not-italic block">
                    — Hon. Yvonne Rumbolt-Jones, former MP Labrador
                  </cite>
                </blockquote>

                {/* Featured Image */}
                <div className="relative w-full h-[280px] sm:h-[360px] md:h-[420px] rounded-2xl overflow-hidden group shadow-lg">
                  <img
                    src="/gallery%20photos/MAIN%20EVENT/MINING%20INVESTMENT%20EVENT%202026_DAY%201_MAIN%20EVENT-4.jpg"
                    alt="Delegates and industry leaders networking at THE Mining Investment Event"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>

              {/* Right Column: Sidebar */}
              <div className="flex flex-col gap-6">
                {/* Quick Facts Card */}
                <div className="bg-[#f8fafc] dark:bg-[#121215] border border-neutral-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-sm transition-colors">
                  <h3 className="text-lg font-black text-[#1a1f2c] dark:text-white tracking-tight mb-5 flex items-center gap-2.5">
                    <span className="w-1.5 h-6 bg-[#C6112F] rounded-full" />
                    {t("about-quick-facts", "Quick Facts")}
                  </h3>
                  <div className="flex flex-col gap-4">
                    {facts.map((fact, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3 group/fact"
                      >
                        <span className="mt-1 w-5 h-5 rounded-full bg-white dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 flex items-center justify-center shrink-0 transition-all duration-300 group-hover/fact:brightness-95">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#C6112F]" />
                        </span>
                        <span className="text-neutral-700 dark:text-zinc-300 text-sm leading-relaxed font-medium">
                          {fact}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Contact Card */}
                <div className="bg-[#0f1117] border border-neutral-800 rounded-2xl p-6 sm:p-8 shadow-lg relative overflow-hidden">
                  {/* Subtle gradient accent */}
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#C6112F] via-[#e8354f] to-[#C6112F]" />
                  <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight mb-4 flex items-center gap-2.5">
                    <span className="w-1.5 h-6 bg-[#C6112F] rounded-full" />
                    {t("about-contact-title", "Contact")}
                  </h3>
                  <p className="text-neutral-200 text-base sm:text-lg leading-relaxed mb-5 font-normal">
                    {t(
                      "about-contact-body",
                      "For more information about 'THE Event' programming or registration, please contact"
                    )}
                  </p>

                  <div className="flex flex-col gap-3">
                    <a
                      href="mailto:jchoi@irinc.ca"
                      className="group/contact flex items-center gap-3.5 p-3.5 rounded-xl bg-white/[0.07] border border-white/10 transition-all duration-300 hover:brightness-95"
                    >
                      <div className="w-10 h-10 rounded-lg bg-[#C6112F]/20 border border-[#C6112F]/40 flex items-center justify-center text-[#ff4d6d] transition-all shrink-0">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                        </svg>
                      </div>
                      <div className="min-w-0 flex flex-col">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Email</span>
                        <span className="text-lg sm:text-xl font-bold text-white transition-colors break-all">
                          jchoi@irinc.ca
                        </span>
                      </div>
                    </a>

                    <a
                      href="tel:+19055153508"
                      className="group/contact flex items-center gap-3.5 p-3.5 rounded-xl bg-white/[0.07] border border-white/10 transition-all duration-300 hover:brightness-95"
                    >
                      <div className="w-10 h-10 rounded-lg bg-[#C6112F]/20 border border-[#C6112F]/40 flex items-center justify-center text-[#ff4d6d] transition-all shrink-0">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                        </svg>
                      </div>
                      <div className="min-w-0 flex flex-col">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
                          {isFr ? "Téléphone" : "Phone"}
                        </span>
                        <span className="text-lg sm:text-xl font-bold text-white transition-colors whitespace-nowrap">
                          +1-905-515-3508
                        </span>
                      </div>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Footer />
      </main>
    </>
  );
}
