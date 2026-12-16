"use client";

import React, { useRef, useState, useMemo, useEffect } from "react";
import Navbar from "@/components/Navbar";
import GetInTouchCTA from "@/components/GetInTouchCTA";
import Footer from "@/components/Footer";
import { useLanguage } from "@/context/LanguageContext";

/* ─── Gallery photos — THE Mining Investment Event 2026 ───
   Order set by the client. New photos live in public/gallery-2026
   (web-optimized copies of public/Photos For Gallery; "1.2" is saved as 1-2). */
const galleryTiles: { img: string; featured?: boolean }[] = [
  { img: "/gallery-2026/0.jpg" },
  { img: "/Gallery Photos copy/MINING INVESTMENT EVENT 2026_DAY 1_GOLF-7.jpg" },
  { img: "/Gallery Photos copy/MINING INVESTMENT EVENT 2026_DAY 1_GOLF-13.jpg" },
  { img: "/Gallery Photos copy/MINING INVESTMENT EVENT 2026_DAY 1_GOLF-16.jpg" },
  { img: "/Gallery Photos copy/MINING INVESTMENT EVENT 2026_DAY 1_MAIN EVENT-4.jpg" },
  { img: "/gallery-2026/1.jpg" },
  { img: "/Gallery Photos copy/MINING INVESTMENT EVENT 2026_DAY 1_MAIN EVENT-20.jpg" },
  { img: "/Gallery Photos copy/MINING INVESTMENT EVENT 2026_DAY 1_MAIN EVENT-39.jpg" },
  { img: "/gallery-2026/1-2.jpg" },
  { img: "/gallery-2026/2.jpg" },
  { img: "/gallery-2026/3.jpg" },
  { img: "/gallery-2026/4.jpg" },
  { img: "/gallery-2026/5.jpg" },
  { img: "/gallery-2026/6.jpg" },
  { img: "/gallery-2026/7.jpg" },
  { img: "/gallery-2026/8.jpg" },
  { img: "/gallery-2026/9.jpg" },
  { img: "/gallery-2026/10.jpg" },
  { img: "/gallery-2026/11.jpg" },
  { img: "/gallery-2026/12.jpg" },
  { img: "/gallery-2026/13.jpg" },
  { img: "/Gallery Photos copy/MINING INVESTMENT EVENT 2026_DAY 3_MAIN EVENT-91.jpg" },
  { img: "/gallery-2026/14.jpg" },
  { img: "/gallery-2026/15.jpg" },
  { img: "/gallery-2026/16.jpg" },
  { img: "/gallery-2026/17.jpg" },
  { img: "/gallery-2026/18.jpg" },
  { img: "/Gallery Photos copy/MINING INVESTMENT EVENT 2026_DAY 3_STUDENTS-6.jpg" },
  { img: "/gallery-2026/19.jpg" },
  { img: "/gallery-2026/20.jpg" },
  { img: "/gallery-2026/galaxy-lounge-2.jpg" },
  { img: "/gallery-2026/galaxy-lounge-3.jpg" },
  { img: "/gallery-2026/21.jpg" },
  { img: "/Gallery Photos copy/MINING INVESTMENT EVENT 2026_DAY 4_MAIN EVENT-10.jpg" },
  { img: "/Gallery Photos copy/MINING INVESTMENT EVENT 2026_DAY 4_MAIN EVENT-58.jpg" },
  { img: "/gallery-2026/22.jpg" },
  { img: "/gallery-2026/23.jpg" },
  { img: "/gallery-2026/24.jpg" },
  { img: "/gallery-2026/25.jpg" },
  { img: "/gallery-2026/26.jpg" },
  { img: "/gallery-2026/27.jpg" },
  { img: "/gallery-2026/28.jpg" },
];

/* ─── Recent Media: the interviews listed on themininginvestmentevent.com/media, same order ─── */
const recentInterviews: { id: string; title: string; channel: string }[] = [
  { id: "wdJzlqxdszo", title: "US Mining Investment Conference Attracts Record Number of Investors", channel: "Crux Investor" },
  { id: "dWFnebV81DM", title: "Quebec’s Hidden Gem 💎 | Exclusive Interview with Joanne Jobin ✨", channel: "Invercio" },
  { id: "_3XTqjB4zo8", title: "THE Mining Investment Event of North Returns June 2024", channel: "Crux Investor" },
  { id: "38Ec5J0viaU", title: "Don't Miss The Mining Investment Event of the North | June 3 - 5, 2025, Quebec City", channel: "Crux Investor" },
  { id: "7PHjDzBZcac", title: "THE Mining Event of the North 2024: Connecting Investors with Vetted Mining Companies", channel: "Crux Investor" },
];

/* ─── Day 1 to Day 3 Playlists Data matching YouTube Shelf Interface ─── */
const playlistsData = [
  {
    id: "interviews",
    dayNum: "Interviews",
    dayNumFR: "Entretiens",
    categoryTag: "INTERVIEW",
    title: "THE Mining Investment Event 2026 VID Interviews",
    titleFR: "THE Mining Investment Event 2026 Entretiens Exclusifs VID",
    description: "Exclusive 1-on-1 interviews from THE Mining Investment Event 2026, presented by VID. Hear directly from industry leaders, CEOs and innovators shaping the future of mining, critical metals and resource investment.",
    descriptionFR: "Entretiens exclusifs individuels de THE Mining Investment Event 2026, présentés par VID. Écoutez directement les leaders de l'industrie, les PDG et les innovateurs...",
    videos: [

      {
        id: "oYmuaZ96KhA",
        title: "Nuvau Minerals Advances the Matagami Mining District Project in Québec",
        titleFR: "Nuvau Minerals fait progresser le projet du district minier de Matagami au Québec",
        duration: "6:46",
        channel: "VID TV",
        categoryTag: "INTERVIEW",
        views: "122 views",
        viewsFR: "122 vues",
        timeAgo: "Feb 17, 2026",
        timeAgoFR: "17 févr. 2026",
        likes: 42,
        thumb: "https://i.ytimg.com/vi/oYmuaZ96KhA/hqdefault.jpg",
      },
      {
        id: "_dCyyv-Fi6o",
        title: "South Kirkland Gold Targets Large-Scale Discovery Potential in Ontario's Kirkland Lake Camp",
        titleFR: "South Kirkland Gold vise un potentiel de découverte à grande échelle en Ontario",
        duration: "5:28",
        channel: "VID TV",
        categoryTag: "INTERVIEW",
        views: "78 views",
        viewsFR: "78 vues",
        timeAgo: "Feb 17, 2026",
        timeAgoFR: "17 févr. 2026",
        likes: 29,
        thumb: "https://i.ytimg.com/vi/_dCyyv-Fi6o/hqdefault.jpg",
      },
      {
        id: "XKYZf4cLwes",
        title: "Pivotal Metals Advances the Horden Lake Copper Project in Québec",
        titleFR: "Pivotal Metals fait progresser le projet de cuivre de Horden Lake au Québec",
        duration: "2:29",
        channel: "VID TV",
        categoryTag: "INTERVIEW",
        views: "32 views",
        viewsFR: "32 vues",
        timeAgo: "Feb 17, 2026",
        timeAgoFR: "17 févr. 2026",
        likes: 18,
        thumb: "https://i.ytimg.com/vi/XKYZf4cLwes/hqdefault.jpg",
      },
      {
        id: "EPsR6oo5QvA",
        title: "Dynasty Gold Advances the Thundercloud Gold Project in Northwestern Ontario",
        titleFR: "Dynasty Gold fait progresser le projet d'or Thundercloud dans le nord-ouest de l'Ontario",
        duration: "2:45",
        channel: "VID TV",
        categoryTag: "INTERVIEW",
        views: "52 views",
        viewsFR: "52 vues",
        timeAgo: "Feb 17, 2026",
        timeAgoFR: "17 févr. 2026",
        likes: 21,
        thumb: "https://i.ytimg.com/vi/EPsR6oo5QvA/hqdefault.jpg",
      },
      {
        id: "m_dCsxzAtlE",
        title: "Brixton Metals Advances Thorn Copper-Gold and Langis Silver Exploration",
        titleFR: "Brixton Metals fait progresser l'exploration du cuivre-or Thorn et de l'argent Langis",
        duration: "3:09",
        channel: "VID TV",
        categoryTag: "INTERVIEW",
        views: "49 views",
        viewsFR: "49 vues",
        timeAgo: "Feb 17, 2026",
        timeAgoFR: "17 févr. 2026",
        likes: 19,
        thumb: "https://i.ytimg.com/vi/m_dCsxzAtlE/hqdefault.jpg",
      },
      {
        id: "k_eq9d6Ti50",
        title: "Q2 Metals Advances the Cisco Lithium Project in Québec's James Bay Region",
        titleFR: "Q2 Metals fait progresser le projet de lithium Cisco dans la région de la Baie-James",
        duration: "4:12",
        channel: "VID TV",
        categoryTag: "INTERVIEW",
        views: "95 views",
        viewsFR: "95 vues",
        timeAgo: "Feb 17, 2026",
        timeAgoFR: "17 févr. 2026",
        likes: 35,
        thumb: "https://i.ytimg.com/vi/k_eq9d6Ti50/hqdefault.jpg",
      },
      {
        id: "XewH4jR9Dig",
        title: "Resouro Strategic Metals Advances the Tiros Titanium-Rare Earths Project in Brazil",
        titleFR: "Resouro Strategic Metals fait progresser le projet Tiros au Brésil",
        duration: "3:50",
        channel: "VID TV",
        categoryTag: "INTERVIEW",
        views: "64 views",
        viewsFR: "64 vues",
        timeAgo: "Feb 17, 2026",
        timeAgoFR: "17 févr. 2026",
        likes: 27,
        thumb: "https://i.ytimg.com/vi/XewH4jR9Dig/hqdefault.jpg",
      },
    ],
  },
  {
    id: "day1",
    dayNum: "Day 1",
    dayNumFR: "Jour 1",
    categoryTag: "KEYNOTE PRESENTATION",
    title: "THE Mining Investment Event 2026 – Day 1 Presentations | CEO Keynotes & Market Strategy",
    titleFR: "THE Mining Investment Event 2026 – Présentations du Jour 1 | Discours des PDG & Stratégie",
    description: "Experience the full lineup of Day 1 presentations from THE Mining Investment Event of the North 2026 – Canada's only Tier 1 global mining investment conference. Held in Quebec City, Day 1...",
    descriptionFR: "Découvrez l'ensemble des présentations du Jour 1 de THE Mining Investment Event of the North 2026 – La seule conférence minière mondiale de niveau 1 au Canada. Tenue à Québec, Jour 1...",
    videos: [
      {
        id: "UjKV33kdUbA",
        title: "Canada's Next Gold Giant? | Blue Lagoon's High-Grade Gold Production Starts Now",
        titleFR: "Le prochain géant de l'or au Canada ? | Production d'or à haute teneur",
        duration: "45:36",
        channel: "VID TV",
        categoryTag: "KEYNOTE PRESENTATION",
        description: "Experience the full lineup of Day 1 presentations from THE Mining Investment Event of the North 2026 – Canada's only Tier 1 global mining investment conference. Held in Quebec City, Day 1 features Blue Lagoon's high-grade gold production strategy and corporate milestones.",
        descriptionFR: "Découvrez les présentations du Jour 1 de THE Mining Investment Event 2026. Tenue à Québec, cette session met en lumière la stratégie de production d'or à haute teneur de Blue Lagoon.",
        views: "713 views",
        viewsFR: "713 vues",
        timeAgo: "Feb 17, 2026",
        timeAgoFR: "17 févr. 2026",
        likes: 45,
        thumb: "https://i.ytimg.com/vi/UjKV33kdUbA/hqdefault.jpg",
      },
      {
        id: "sajPA8WXXjg",
        title: "Massive Gold Growth Ahead? | Orezone's Multi-Asset Gold Growth Unleashed",
        titleFR: "Croissance massive de l'or à venir ? | Croissance multi-actifs d'Orezone",
        duration: "32:18",
        channel: "VID TV",
        categoryTag: "PRESENTATION",
        description: "Watch Orezone's presentation on multi-asset gold growth, production expansion and long-term capital allocation strategies at THE Mining Investment Event 2026.",
        descriptionFR: "Regardez la présentation d'Orezone sur la croissance de la production d'or multi-actifs et l'allocation stratégique de capital lors de THE Mining Investment Event 2026.",
        views: "209 views",
        viewsFR: "209 vues",
        timeAgo: "Feb 17, 2026",
        timeAgoFR: "17 févr. 2026",
        likes: 38,
        thumb: "https://i.ytimg.com/vi/sajPA8WXXjg/hqdefault.jpg",
      },
      {
        id: "M8ayyKliNkk",
        title: "The Next Gold Empire: Ready to Scale | Osisko Development & Capital Strategy",
        titleFR: "Le prochain empire de l'or : Prêt à évoluer | Développement Osisko",
        duration: "28:40",
        channel: "VID TV",
        categoryTag: "KEYNOTE PRESENTATION",
        views: "189 views",
        viewsFR: "189 vues",
        timeAgo: "Feb 17, 2026",
        timeAgoFR: "17 févr. 2026",
        likes: 52,
        thumb: "https://i.ytimg.com/vi/M8ayyKliNkk/hqdefault.jpg",
      },
      {
        id: "kXf1MQRPZCo",
        title: "Gold Producer Going Massive: No Share Dilution | Heliostar Metals",
        titleFR: "Producteur d'or en pleine expansion : Aucune dilution d'actions",
        duration: "40:12",
        channel: "VID TV",
        categoryTag: "PRESENTATION",
        views: "408 views",
        viewsFR: "408 vues",
        timeAgo: "Feb 17, 2026",
        timeAgoFR: "17 févr. 2026",
        likes: 41,
        thumb: "https://i.ytimg.com/vi/kXf1MQRPZCo/hqdefault.jpg",
      },
      {
        id: "WZLatWI1VlI",
        title: "Why IAMGOLD Could Surge: Hidden Value Revealed | IAMGOLD Corporation",
        titleFR: "Pourquoi IAMGOLD pourrait augmenter : Valeur cachée révélée",
        duration: "35:09",
        channel: "VID TV",
        categoryTag: "PRESENTATION",
        views: "312 views",
        viewsFR: "312 vues",
        timeAgo: "Feb 17, 2026",
        timeAgoFR: "17 févr. 2026",
        likes: 33,
        thumb: "https://i.ytimg.com/vi/WZLatWI1VlI/hqdefault.jpg",
      },
      {
        id: "1Mo6aPMY7Y8",
        title: "The Critical Minerals Race: Future Depends Here | U.S. Ambassador Keynote",
        titleFR: "La course aux minéraux critiques : L'avenir dépend d'ici",
        duration: "29:47",
        channel: "VID TV",
        categoryTag: "PRESENTATION",
        views: "640 views",
        viewsFR: "640 vues",
        timeAgo: "Feb 17, 2026",
        timeAgoFR: "17 févr. 2026",
        likes: 29,
        thumb: "https://i.ytimg.com/vi/1Mo6aPMY7Y8/hqdefault.jpg",
      },
      {
        id: "BQrBf6Sdc5k",
        title: "Unlocking Canada's Gold Future: Multibagger Potential | Stellar Gold",
        titleFR: "Libérer l'avenir de l'or au Canada : Potentiel exceptionnel",
        duration: "14:38",
        channel: "VID TV",
        categoryTag: "PRESENTATION",
        views: "47 views",
        viewsFR: "47 vues",
        timeAgo: "Feb 17, 2026",
        timeAgoFR: "17 févr. 2026",
        likes: 22,
        thumb: "https://i.ytimg.com/vi/BQrBf6Sdc5k/hqdefault.jpg",
      },
    ],
  },
  {
    id: "day2",
    dayNum: "Day 2",
    dayNumFR: "Jour 2",
    categoryTag: "PANEL DISCUSSION",
    title: "THE Mining Investment Event 2026 – Day 2 Presentations | Critical Metals, ESG & Royalties",
    titleFR: "THE Mining Investment Event 2026 – Présentations du Jour 2 | Minéraux Critiques, ESG & Redevances",
    description: "Watch full Day 2 sessions covering critical minerals, battery metals supply chains, royalty streaming panels, SHE-Co initiatives and ESG best practices.",
    descriptionFR: "Regardez les sessions intégrales du Jour 2 couvrant les minéraux critiques, les chaînes d'approvisionnement en métaux de batterie, les redevances et l'initiative SHE-Co.",
    videos: [
      {
        id: "wOa0mN4ughY",
        title: "Inside Mining's Next Giant: High-Grade Growth Strategy | Contango Silver & Gold",
        titleFR: "Au cœur du prochain géant minier : Stratégie de croissance à haute teneur",
        duration: "18:25",
        channel: "VID TV",
        categoryTag: "PRESENTATION",
        views: "580 views",
        viewsFR: "580 vues",
        timeAgo: "Feb 18, 2026",
        timeAgoFR: "18 févr. 2026",
        likes: 31,
        thumb: "https://i.ytimg.com/vi/wOa0mN4ughY/hqdefault.jpg",
      },
      {
        id: "X1NpnA8zC8Q",
        title: "Massive New Silver Scale: The 2026 Strategy | Outcrop Silver & Gold",
        titleFR: "Nouvelle échelle d'argent massive : La stratégie 2026",
        duration: "16:40",
        channel: "VID TV",
        categoryTag: "PRESENTATION",
        views: "420 views",
        viewsFR: "420 vues",
        timeAgo: "Feb 18, 2026",
        timeAgoFR: "18 févr. 2026",
        likes: 24,
        thumb: "https://i.ytimg.com/vi/X1NpnA8zC8Q/hqdefault.jpg",
      },
      {
        id: "xJZP3AY0iLc",
        title: "Mining's Massive Next Boom: AI Changes Everything | Salman Partners",
        titleFR: "Le prochain boom minier : L'IA change tout",
        duration: "21:15",
        channel: "VID TV",
        categoryTag: "PANEL DISCUSSION",
        views: "690 views",
        viewsFR: "690 vues",
        timeAgo: "Feb 18, 2026",
        timeAgoFR: "18 févr. 2026",
        likes: 39,
        thumb: "https://i.ytimg.com/vi/xJZP3AY0iLc/hqdefault.jpg",
      },
      {
        id: "Nx8NrD2-VBk",
        title: "Cracking The Off-Take Code: Glencore's Growth Strategy | Glencore Canada",
        titleFR: "Décoder les contrats d'off-take : Stratégie de croissance de Glencore",
        duration: "19:50",
        channel: "VID TV",
        categoryTag: "PANEL DISCUSSION",
        views: "510 views",
        viewsFR: "510 vues",
        timeAgo: "Feb 18, 2026",
        timeAgoFR: "18 févr. 2026",
        likes: 28,
        thumb: "https://i.ytimg.com/vi/Nx8NrD2-VBk/hqdefault.jpg",
      },
      {
        id: "4KdA7QwfAtM",
        title: "Quebec's Multi-Billion Mineral Boom: Future Mining Powerhouse | Quebec Panel",
        titleFR: "Le boom minéral de plusieurs milliards au Québec : Puissance minière du futur",
        duration: "24:30",
        channel: "VID TV",
        categoryTag: "PANEL DISCUSSION",
        views: "730 views",
        viewsFR: "730 vues",
        timeAgo: "Feb 18, 2026",
        timeAgoFR: "18 févr. 2026",
        likes: 47,
        thumb: "https://i.ytimg.com/vi/4KdA7QwfAtM/hqdefault.jpg",
      },
      {
        id: "BhZNr_8vuCw",
        title: "Critical Metals & ESG Excellence Spotlight | Executive Keynotes",
        titleFR: "Métaux critiques et excellence ESG : Discours principaux",
        duration: "17:10",
        channel: "VID TV",
        categoryTag: "KEYNOTE PRESENTATION",
        views: "360 views",
        viewsFR: "360 vues",
        timeAgo: "Feb 18, 2026",
        timeAgoFR: "18 févr. 2026",
        likes: 25,
        thumb: "https://i.ytimg.com/vi/BhZNr_8vuCw/hqdefault.jpg",
      },
      {
        id: "QMvZtKsg258",
        title: "Bolivia's Next Silver Giant: Massive Open Pits | New Pacific Metals",
        titleFR: "Le prochain géant de l'argent en Bolivie : Fosses ouvertes massives",
        duration: "15:45",
        channel: "VID TV",
        categoryTag: "PRESENTATION",
        views: "490 views",
        viewsFR: "490 vues",
        timeAgo: "Feb 18, 2026",
        timeAgoFR: "18 févr. 2026",
        likes: 30,
        thumb: "https://i.ytimg.com/vi/QMvZtKsg258/hqdefault.jpg",
      },
    ],
  },
  {
    id: "day3",
    dayNum: "Day 3",
    dayNumFR: "Jour 3",
    categoryTag: "HIGHLIGHTS",
    title: "THE Mining Investment Event 2026 – Day 3 Presentations | Explorers, Developers & Spotlights",
    titleFR: "THE Mining Investment Event 2026 – Présentations du Jour 3 | Explorateurs, Développeurs & Vitrines",
    description: "Explore Day 3 presentations showcasing high-grade discoveries, junior mining pitches, student sponsorship award ceremonies and closing remarks.",
    descriptionFR: "Explorez les présentations du Jour 3 présentant des découvertes à haute teneur, des présentations de projets juniors et la cérémonie de clôture.",
    videos: [
      {
        id: "q9_nsx6pFvc",
        title: "Why Yukon, Why Now? | Discovery, Scale & Development in Canada's Next Mining District",
        titleFR: "Pourquoi le Yukon, pourquoi maintenant ? | Découverte & Développement",
        duration: "23:40",
        channel: "VID TV",
        categoryTag: "PRESENTATION",
        views: "640 views",
        viewsFR: "640 vues",
        timeAgo: "Feb 19, 2026",
        timeAgoFR: "19 févr. 2026",
        likes: 36,
        thumb: "https://i.ytimg.com/vi/q9_nsx6pFvc/hqdefault.jpg",
      },
      {
        id: "wsi7YowJUWw",
        title: "How to Pick Junior Mining Winners | Top Mining CEOs Share Their Investment Playbook",
        titleFR: "Comment choisir les gagnants miniers juniors | Les grands PDG partagent leur stratégie",
        duration: "19:15",
        channel: "VID TV",
        categoryTag: "PANEL DISCUSSION",
        views: "520 views",
        viewsFR: "520 vues",
        timeAgo: "Feb 19, 2026",
        timeAgoFR: "19 févr. 2026",
        likes: 33,
        thumb: "https://i.ytimg.com/vi/wsi7YowJUWw/hqdefault.jpg",
      },
      {
        id: "a3S8YCiBS0A",
        title: "Could Dryden Gold Be Building the Next Red Lake? | Trey Wasser on District-Scale Gold",
        titleFR: "Dryden Gold pourrait-il construire le prochain Red Lake ?",
        duration: "17:50",
        channel: "VID TV",
        categoryTag: "INTERVIEW",
        views: "480 views",
        viewsFR: "480 vues",
        timeAgo: "Feb 19, 2026",
        timeAgoFR: "19 févr. 2026",
        likes: 27,
        thumb: "https://i.ytimg.com/vi/a3S8YCiBS0A/hqdefault.jpg",
      },
      {
        id: "Rd4fqZ2v_q4",
        title: "Massive Gold Upside Unlocked: Abcourt Mines Ramps Up Production at Sleeping Giant",
        titleFR: "Potentiel d'or massif débloqué : Abcourt Mines augmente sa production",
        duration: "16:30",
        channel: "VID TV",
        categoryTag: "PRESENTATION",
        views: "590 views",
        viewsFR: "590 vues",
        timeAgo: "Feb 19, 2026",
        timeAgoFR: "19 févr. 2026",
        likes: 32,
        thumb: "https://i.ytimg.com/vi/Rd4fqZ2v_q4/hqdefault.jpg",
      },
      {
        id: "3LlhJNFIyTM",
        title: "The Honourable Kody Blois on Canada's Mining Future & Policy Framework",
        titleFR: "L'honorable Kody Blois sur l'avenir minier du Canada",
        duration: "14:20",
        channel: "VID TV",
        categoryTag: "KEYNOTE PRESENTATION",
        views: "710 views",
        viewsFR: "710 vues",
        timeAgo: "Feb 19, 2026",
        timeAgoFR: "19 févr. 2026",
        likes: 44,
        thumb: "https://i.ytimg.com/vi/3LlhJNFIyTM/hqdefault.jpg",
      },
      {
        id: "Fs4dOARX8qg",
        title: "Massive Copper Merger Revealed | Cygnus Metals & Central Asia Metals Deal Explained",
        titleFR: "Fusion cuivre massive révélée : Accord Cygnus Metals & Central Asia Metals",
        duration: "20:10",
        channel: "VID TV",
        categoryTag: "PRESENTATION",
        views: "660 views",
        viewsFR: "660 vues",
        timeAgo: "Feb 19, 2026",
        timeAgoFR: "19 févr. 2026",
        likes: 38,
        thumb: "https://i.ytimg.com/vi/Fs4dOARX8qg/hqdefault.jpg",
      },
      {
        id: "UFLn0PQi_A4",
        title: "Emerging Explorers & Junior Mining Discoveries | Day 3 Closing Showcase",
        titleFR: "Explorateurs émergents & Découvertes minières juniors | Vitrine de clôture",
        duration: "15:40",
        channel: "VID TV",
        categoryTag: "HIGHLIGHTS",
        views: "430 views",
        viewsFR: "430 vues",
        timeAgo: "Feb 19, 2026",
        timeAgoFR: "19 févr. 2026",
        likes: 26,
        thumb: "https://i.ytimg.com/vi/UFLn0PQi_A4/hqdefault.jpg",
      },
    ],
  },
];

/* ─── Reusable YouTube Playlist Shelf Row Component ─── */
function YouTubePlaylistShelf({
  playlist,
  onPlayVideo,
}: {
  playlist: (typeof playlistsData)[0];
  onPlayVideo: (videoId: string) => void;
}) {
  const { lang } = useLanguage();
  const isFr = lang === "FR";
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -450, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 450, behavior: "smooth" });
    }
  };

  return (
    <div className="w-full mb-12 sm:mb-14 border-b border-neutral-800/80 pb-10">
      {/* Playlist Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-3">
          <h2 className="text-lg sm:text-xl md:text-[22px] font-bold text-[#f1f1f1] tracking-tight leading-snug">
            {isFr ? playlist.titleFR : playlist.title}
          </h2>
        </div>

        {/* Play all button */}
        <button
          onClick={() => onPlayVideo(playlist.videos[0].id)}
          className="inline-flex items-center gap-2 text-white hover:text-neutral-200 font-semibold text-xs sm:text-sm px-4 py-1.5 rounded-full bg-neutral-800/90 hover:bg-neutral-700 transition-colors border border-neutral-700 shrink-0 cursor-pointer"
        >
          <svg className="w-3.5 h-3.5 fill-current text-white" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
          <span>{isFr ? "Tout lire" : "Play all"}</span>
        </button>
      </div>

      {/* Playlist Subtext Description */}
      <p className="text-neutral-400 text-xs sm:text-sm max-w-5xl leading-relaxed mb-5 font-normal">
        {isFr ? playlist.descriptionFR : playlist.description}
      </p>

      {/* Carousel Track with Navigation Buttons */}
      <div className="relative group/shelf">
        <button
          onClick={scrollLeft}
          className="absolute -left-3 sm:-left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#272727]/90 hover:bg-[#3f3f3f] text-white shadow-2xl border border-white/10 flex items-center justify-center text-lg z-20 opacity-0 group-hover/shelf:opacity-100 transition-opacity duration-200 cursor-pointer"
          aria-label="Scroll left"
        >
          ‹
        </button>

        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto scrollbar-none scroll-smooth py-1 px-0.5"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {playlist.videos.map((vid, idx) => (
            <div
              key={idx}
              onClick={() => onPlayVideo(vid.id)}
              className="w-[230px] sm:w-[250px] md:w-[270px] shrink-0 flex flex-col group/card cursor-pointer"
            >
              <div className="relative aspect-video rounded-xl overflow-hidden bg-neutral-900 shadow-md transition-all duration-200">
                <img
                  src={vid.thumb}
                  alt={isFr ? vid.titleFR : vid.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover/card:scale-105"
                  loading="lazy"
                />

                <span className="absolute bottom-1.5 right-1.5 bg-black/85 text-white text-[11px] font-semibold px-1.5 py-0.5 rounded tracking-wide">
                  {vid.duration}
                </span>

                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover/card:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-[#C6112F] text-white flex items-center justify-center shadow-lg transform scale-90 group-hover/card:scale-100 transition-transform">
                    <svg className="w-5 h-5 fill-current ml-0.5" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="flex items-start justify-between gap-1 mt-2.5">
                <h3 className="text-xs sm:text-[13px] font-semibold text-[#f1f1f1] line-clamp-2 leading-snug group-hover/card:text-white transition-colors">
                  {isFr ? vid.titleFR : vid.title}
                </h3>
                <button className="text-neutral-400 hover:text-white p-0.5 text-sm shrink-0 transition-colors">
                  ⋮
                </button>
              </div>

              <span className="text-[11px] text-neutral-400 font-medium mt-1">
                {vid.channel || "VID TV"}
              </span>

              <span className="text-[11px] text-neutral-400 font-medium mt-0.5">
                {isFr ? vid.viewsFR : vid.views} • {isFr ? vid.timeAgoFR : vid.timeAgo}
              </span>
            </div>
          ))}
        </div>

        <button
          onClick={scrollRight}
          className="absolute -right-3 sm:-right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#272727]/90 hover:bg-[#3f3f3f] text-white shadow-2xl border border-white/10 flex items-center justify-center text-lg z-20 opacity-90 group-hover/shelf:opacity-100 transition-opacity duration-200 cursor-pointer"
          aria-label="Scroll right"
        >
          ›
        </button>
      </div>
    </div>
  );
}

export default function MediaPage() {
  const { t, lang } = useLanguage();
  const isFr = lang === "FR";

  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [activeVideoId, setActiveVideoId] = useState<string>("UjKV33kdUbA");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("newest");
  const [showMoreDesc, setShowMoreDesc] = useState<boolean>(true);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  // Recent Media: a video's player only loads once its thumbnail is clicked.
  const [playingInterview, setPlayingInterview] = useState<string | null>(null);

  /* All videos flattened */
  const allVideos = useMemo(() => {
    return playlistsData.flatMap((p) =>
      p.videos.map((v) => {
        const customDesc = isFr ? (v as { descriptionFR?: string }).descriptionFR : (v as { description?: string }).description;
        return {
          ...v,
          playlistId: p.id,
          playlistTitle: isFr ? p.titleFR : p.title,
          playlistDesc: isFr ? p.descriptionFR : p.description,
          videoDesc: customDesc || (isFr ? p.descriptionFR : p.description),
        };
      })
    );
  }, [isFr]);

  /* Currently active video object */
  const activeVideoObj = useMemo(() => {
    return allVideos.find((v) => v.id === activeVideoId) || allVideos[0];
  }, [allVideos, activeVideoId]);

  /* Currently active playlist context */
  const activePlaylist = useMemo(() => {
    return playlistsData.find((p) => p.videos.some((v) => v.id === activeVideoId)) || playlistsData[1];
  }, [activeVideoId]);

  const openLightbox = (i: number) => setLightboxIdx(i);
  const closeLightbox = () => setLightboxIdx(null);
  const prevImage = () =>
    setLightboxIdx((p) => (p !== null ? (p - 1 + galleryTiles.length) % galleryTiles.length : null));
  const nextImage = () =>
    setLightboxIdx((p) => (p !== null ? (p + 1) % galleryTiles.length : null));

  useEffect(() => {
    if (lightboxIdx === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") prevImage();
      else if (e.key === "ArrowRight") nextImage();
    };
    window.addEventListener("keydown", handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightboxIdx]);

  const handlePlayVideo = (videoId: string) => {
    setActiveVideoId(videoId);
    const playerEl = document.getElementById("main-featured-player");
    if (playerEl) {
      playerEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      <Navbar />
      <main className="flex flex-col flex-grow w-full bg-[#09090b] text-white font-sans antialiased overflow-x-hidden pt-28 sm:pt-32 md:pt-36 lg:pt-[152px] xl:pt-[160px]">

        {/* ═══════════════ HERO BANNER ═══════════════ */}
        <section className="relative w-full bg-[#0f1117] overflow-hidden">
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#C6112F]/15 via-transparent to-transparent" />
          <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6 md:px-8 pt-6 sm:pt-8 md:pt-10 pb-10 sm:pb-12 md:pb-14">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-neutral-400 mb-6">
              <a href="/" className="hover:text-white transition-colors">{t("nav-home", "Home")}</a>
              <span className="text-[#C6112F]">›</span>
              <span className="text-white">{t("nav-gallery", "Gallery")}</span>
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white tracking-tight leading-none uppercase">
              {t("nav-gallery", "Gallery")}
            </h1>
            <div className="w-20 h-[3px] bg-[#C6112F] rounded-full mt-6" />
          </div>
        </section>

        {/* ═══════════════ 1. PHOTO GALLERY GRID (VISIBLE FIRST) ═══════════════ */}
        <section className="relative w-full bg-white dark:bg-[#09090b] py-12 sm:py-14 md:py-16">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 md:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {galleryTiles.map((tile, i) => (
                <div
                  key={i}
                  onClick={() => openLightbox(i)}
                  className={`group relative cursor-pointer overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-900 shadow-[0_8px_25px_rgba(0,0,0,0.06)] transition-all duration-500 hover:border-[#C6112F]/50 hover:shadow-[0_20px_45px_rgba(198,17,47,0.2)] hover:-translate-y-1 ${tile.featured ? "sm:col-span-2" : ""
                    }`}
                  style={{ aspectRatio: tile.featured ? "8/3" : "4/3" }}
                >
                  <img
                    src={tile.img}
                    alt={`THE Mining Investment Event Photo ${i + 1}`}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors duration-300" />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════════════ RECENT MEDIA (INTERVIEWS) ═══════════════ */}
        <section id="recent-media" className="relative w-full bg-white dark:bg-[#09090b] pb-12 sm:pb-14 md:pb-16 scroll-mt-28">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 md:px-8">
            <div className="mb-8">
              <span className="text-[#C6112F] text-xs font-bold tracking-[0.25em] uppercase mb-2 block">
                {isFr ? "ENTREVUES" : "INTERVIEWS"}
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-[#1a1f2c] dark:text-white tracking-tight mb-2">
                {isFr ? "Médias récents" : "Recent Media"}
              </h2>
              <div className="w-16 h-[3.5px] bg-[#C6112F] rounded-full" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {recentInterviews.map((video) => (
                <article
                  key={video.id}
                  className="flex flex-col rounded-2xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131b2e] shadow-[0_8px_25px_rgba(0,0,0,0.06)] transition-all duration-500 hover:border-[#C6112F]/50 hover:-translate-y-1"
                >
                  <div className="relative w-full aspect-video bg-black">
                    {playingInterview === video.id ? (
                      <iframe
                        src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`}
                        title={video.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                        className="absolute inset-0 w-full h-full border-0"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPlayingInterview(video.id)}
                        aria-label={`${isFr ? "Lire" : "Play"}: ${video.title}`}
                        className="group absolute inset-0 w-full h-full cursor-pointer"
                      >
                        <img
                          src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
                          alt=""
                          loading="lazy"
                          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <span className="absolute inset-0 bg-black/25 group-hover:bg-black/10 transition-colors duration-300" />
                        <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-[#C6112F] text-white flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110">
                          <svg className="w-6 h-6 ml-1" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </span>
                      </button>
                    )}
                  </div>
                  <div className="p-4 sm:p-5 flex flex-col gap-2 flex-1">
                    <span className="text-[#C6112F] text-[10px] font-black tracking-[0.2em] uppercase">
                      {video.channel}
                    </span>
                    <h3 className="text-sm sm:text-base font-extrabold text-neutral-900 dark:text-white leading-snug">
                      {video.title}
                    </h3>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════════════ 2. MAIN FEATURED YOUTUBE SECTION (HIDDEN AT THIS TIME) ═══════════════ */}
        {false && (
          <>
            <section id="main-featured-player" className="relative w-full py-12 sm:py-14 md:py-16 bg-white dark:bg-[#0b101d] border-t border-b border-neutral-200/80 dark:border-neutral-800 scroll-mt-28">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-8">

            {/* Category Tabs & Search/Sort Bar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8 pb-4 border-b border-neutral-200/80 dark:border-neutral-800">
              {/* Filter Tabs */}
              <div className="flex items-center gap-4 sm:gap-6 xl:gap-8 overflow-x-auto pb-2 lg:pb-0 scrollbar-none">
                {[
                  { id: "ALL", label: "ALL" },
                  { id: "PRESENTATIONS", label: "PRESENTATIONS" },
                  { id: "INTERVIEWS", label: "INTERVIEWS" },
                  { id: "HIGHLIGHTS", label: "HIGHLIGHTS" },
                  { id: "PRESS & MEDIA", label: "PRESS & MEDIA" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveCategory(tab.id)}
                    className={`relative pb-2 text-xs sm:text-sm font-extrabold tracking-wider uppercase transition-colors shrink-0 cursor-pointer ${activeCategory === tab.id
                      ? "text-[#C6112F]"
                      : "text-neutral-600 dark:text-slate-400 hover:text-neutral-900 dark:hover:text-white"
                      }`}
                  >
                    {tab.label}
                    {activeCategory === tab.id && (
                      <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#C6112F] rounded-full" />
                    )}
                  </button>
                ))}
              </div>

              {/* Search & Sort Controls */}
              <div className="flex items-center gap-3 w-full lg:w-auto">
                <div className="relative flex-1 lg:w-60">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search videos..."
                    className="w-full pl-3.5 pr-8 py-1.5 rounded-lg text-xs bg-white dark:bg-[#161f33] border border-neutral-200 dark:border-slate-800 text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none focus:border-[#C6112F]"
                  />
                  <svg className="w-3.5 h-3.5 text-neutral-400 absolute right-3 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <circle cx="11" cy="11" r="8" />
                    <path d="M21 21l-4.35-4.35" />
                  </svg>
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#161f33] border border-neutral-200 dark:border-slate-800 text-neutral-800 dark:text-slate-200 focus:outline-none focus:border-[#C6112F] cursor-pointer"
                >
                  <option value="newest">Newest First</option>
                  <option value="popular">Most Popular</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>
            </div>

            {/* 2-Column Main Player & Playlist Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-stretch">

              {/* ─── LEFT COLUMN: BIG YOUTUBE CARD & DETAILS (7 Cols on lg, 8 Cols on xl+) ─── */}
              <div className="lg:col-span-7 xl:col-span-8 flex flex-col justify-between">

                <div>
                  {/* Cinema Video Player Container */}
                  <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black shadow-xl border border-neutral-200/80 dark:border-neutral-800">
                    <iframe
                      src={`https://www.youtube.com/embed/${activeVideoId}?autoplay=0&mute=1&rel=0`}
                      title={isFr && activeVideoObj.titleFR ? activeVideoObj.titleFR : activeVideoObj.title}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>

                  {/* Metadata Below Video Player Card */}
                  <div className="mt-4">
                    {/* Red Category Tag */}
                    <span className="text-[11px] font-black tracking-widest text-[#C6112F] uppercase block mb-1">
                      {activeVideoObj.categoryTag || "KEYNOTE PRESENTATION"}
                    </span>

                    {/* Main Video Title */}
                    <h2 className="text-xl sm:text-2xl font-black text-neutral-900 dark:text-white leading-tight mb-2">
                      {isFr && activeVideoObj.titleFR ? activeVideoObj.titleFR : activeVideoObj.title}
                    </h2>

                    {/* Description Paragraph with Full Text & Clear Toggle */}
                    <div className="mt-3 text-xs sm:text-sm text-neutral-600 dark:text-slate-300 leading-relaxed font-medium">
                      <p className={showMoreDesc ? "leading-relaxed" : "line-clamp-2 leading-relaxed"}>
                        {activeVideoObj.videoDesc || activeVideoObj.playlistDesc}
                      </p>
                      <div className="mt-2.5 flex items-center gap-2">
                        <button
                          onClick={() => setShowMoreDesc(!showMoreDesc)}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#C6112F]/10 text-[#C6112F] hover:brightness-95 font-bold text-xs uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-2xs group"
                          title={showMoreDesc ? (isFr ? "Réduire la description" : "Collapse description") : (isFr ? "Afficher toute la description" : "Show full description")}
                        >
                          {showMoreDesc ? (
                            <>
                              <span>{isFr ? "AFFICHER MOINS" : "SHOW LESS"}</span>
                              <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#C6112F] group-hover:bg-white text-white text-[10px] font-black leading-none transition-colors">✕</span>
                            </>
                          ) : (
                            <>
                              <span>{isFr ? "AFFICHER PLUS" : "SHOW MORE"}</span>
                              <svg className="w-3.5 h-3.5 transition-transform group-hover:translate-y-0.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                              </svg>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                  </div>
                </div>

              </div>

              {/* ─── RIGHT COLUMN: VISIBLE PLAYLIST CARD (5 Cols on lg, 4 Cols on xl+) ─── */}
              <div className="lg:col-span-5 xl:col-span-4 bg-white dark:bg-[#131a2b] border border-neutral-200 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-sm flex flex-col justify-between h-full min-h-[480px] lg:min-h-0 lg:max-h-none">

                {/* Playlist Header */}
                <div className="flex items-start justify-between border-b border-neutral-100 dark:border-slate-800 pb-3 shrink-0">
                  <div>
                    <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                      Playlist
                    </h3>
                    <p className="text-xs font-semibold text-neutral-500 dark:text-slate-400 mt-0.5">
                      THE Mining Investment Event 2026
                    </p>
                    <span className="text-[11px] font-medium text-neutral-400 dark:text-slate-500 mt-0.5 block">
                      15 / 45 videos
                    </span>
                  </div>
                  <button className="text-neutral-400 hover:text-neutral-700 dark:hover:text-white p-1 text-base leading-none">
                    ✕
                  </button>
                </div>

                {/* Playlist Video List */}
                <div className="flex-1 overflow-y-auto space-y-3.5 my-3 pr-1 max-h-[480px] lg:max-h-[520px] xl:max-h-[560px]">
                  {activePlaylist.videos.map((vid, idx) => {
                    const isPlaying = vid.id === activeVideoId;
                    return (
                      <div
                        key={vid.id}
                        onClick={() => handlePlayVideo(vid.id)}
                        className={`flex items-start gap-3 p-1.5 rounded-lg cursor-pointer transition-all ${isPlaying
                          ? "bg-neutral-50 dark:bg-slate-800/80"
                          : "hover:bg-neutral-50/80 dark:hover:bg-slate-800/40"
                          }`}
                      >
                        <span className={`text-xs font-bold w-4 text-center shrink-0 pt-1 ${isPlaying ? "text-[#C6112F]" : "text-neutral-800 dark:text-slate-300"
                          }`}>
                          {idx + 1}
                        </span>

                        <div className={`relative w-24 sm:w-26 xl:w-28 aspect-video rounded-md overflow-hidden bg-neutral-900 shrink-0 shadow-2xs ${isPlaying ? "border-2 border-[#C6112F]" : "border border-neutral-200 dark:border-slate-800"
                          }`}>
                          <img
                            src={vid.thumb}
                            alt={vid.title}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute bottom-1 right-1 bg-black/90 text-white font-mono text-[10px] font-semibold px-1 rounded">
                            {vid.duration}
                          </span>
                        </div>

                        <div className="flex-1 min-w-0">
                          <h4 className="text-xs xl:text-[13px] font-bold leading-snug line-clamp-2 text-neutral-900 dark:text-white">
                            {isFr && vid.titleFR ? vid.titleFR : vid.title}
                          </h4>
                          <span className="text-[11px] font-medium text-neutral-500 dark:text-slate-400 mt-1 block">
                            THE Mining Investment Event
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Bottom Red Outlined Button */}
                <div className="pt-2 shrink-0">
                  <a
                    href="https://www.youtube.com/@VIDCONFERENCES"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2 px-4 rounded-lg border border-[#C6112F] text-[#C6112F] font-bold text-xs uppercase tracking-wider text-center transition-colors block hover:brightness-95"
                  >
                    VIEW FULL PLAYLIST
                  </a>
                </div>

              </div>

            </div>

          </div>
        </section>

        {/* ═══════════════ 3. STACKED YOUTUBE PLAYLIST SHELVES ═══════════════ */}
        <section className="relative w-full bg-[#0f0f0f] text-white py-12 sm:py-14 md:py-16 border-b border-neutral-800">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-8">
            <div className="space-y-4">
              {playlistsData.map((playlist) => (
                <YouTubePlaylistShelf
                  key={playlist.id}
                  playlist={playlist}
                  onPlayVideo={handlePlayVideo}
                />
              ))}
            </div>
          </div>
        </section>
          </>
        )}

        <GetInTouchCTA />
        <Footer />
      </main>

      {/* ═══════════════ LIGHTBOX MODAL FOR PHOTOS ═══════════════ */}
      {lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center"
          onClick={closeLightbox}
        >
          <button
            onClick={closeLightbox}
            className="absolute top-6 right-6 text-white/70 hover:text-white text-3xl z-10 transition-colors cursor-pointer"
            aria-label="Close preview"
          >
            ✕
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); prevImage(); }}
            className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 text-white flex items-center justify-center text-2xl transition-all z-10 cursor-pointer hover:brightness-95"
            aria-label="Previous image"
          >
            ‹
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); nextImage(); }}
            className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 text-white flex items-center justify-center text-2xl transition-all z-10 cursor-pointer hover:brightness-95"
            aria-label="Next image"
          >
            ›
          </button>
          <div className="max-w-[90vw] max-h-[85vh] relative flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <img
              src={galleryTiles[lightboxIdx].img}
              alt={`THE Mining Investment Event Photo ${lightboxIdx + 1}`}
              className="max-w-full max-h-[85vh] object-contain rounded-lg"
            />
            <div className="text-center mt-3">
              <span className="text-white/50 text-xs font-semibold tracking-wider">
                {lightboxIdx + 1} / {galleryTiles.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
