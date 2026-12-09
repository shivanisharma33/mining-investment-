"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";

/**
 * Renders the agenda PDF's pages with pdf.js (react-pdf) instead of the
 * browser's built-in PDF viewer.
 *
 * The built-in viewer is unreliable here: inside <object>/<iframe> most
 * browsers ignore the `#page=N` fragment, so every thumbnail and the main view
 * showed page 1. Drawing each page ourselves shows the right page everywhere.
 *
 * pdf.js touches browser-only globals, so this module must be loaded with
 * next/dynamic and `ssr: false` (see AgendaPdfViewer).
 *
 * The worker must be configured in the module that renders <Document>/<Page>.
 */
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

interface AgendaPdfPagesProps {
  file: string;
  activePage: number;
  zoomLevel: number;
  isFr: boolean;
  title: string;
  onPageCount: (pages: number) => void;
  onSelectPage: (page: number) => void;
  /** Controls bar rendered under the main page. */
  controls: React.ReactNode;
}

const THUMB_WIDTH = 100;

function Spinner({ label }: { label: string }) {
  return (
    <div className="w-full h-full min-h-[200px] flex flex-col items-center justify-center gap-3">
      <span className="w-8 h-8 rounded-full border-2 border-neutral-200 dark:border-slate-700 border-t-[#C6112F] animate-spin" />
      <p className="text-xs font-bold text-neutral-500 dark:text-slate-400 uppercase tracking-wider">
        {label}
      </p>
    </div>
  );
}

export default function AgendaPdfPages({
  file,
  activePage,
  zoomLevel,
  isFr,
  title,
  onPageCount,
  onSelectPage,
  controls,
}: AgendaPdfPagesProps) {
  const [numPages, setNumPages] = useState(0);
  const [failed, setFailed] = useState(false);
  const [mainWidth, setMainWidth] = useState(0);
  // <Document> only renders its children once the PDF has loaded, so the main
  // frame is measured through a callback ref rather than a mount effect.
  const [mainEl, setMainEl] = useState<HTMLDivElement | null>(null);
  const mainRef = useCallback((el: HTMLDivElement | null) => setMainEl(el), []);

  // Fit the main page to the width of its frame; zoom scales from there.
  useEffect(() => {
    if (!mainEl) return;
    const update = () => setMainWidth(mainEl.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(mainEl);
    return () => observer.disconnect();
  }, [mainEl]);

  const loadingLabel = isFr ? "Chargement du document…" : "Loading document…";
  const pageWidth = Math.max(200, Math.round((mainWidth - 16) * (zoomLevel / 100)));

  return (
    <Document
      file={file}
      onLoadSuccess={({ numPages: pages }) => {
        setNumPages(pages);
        setFailed(false);
        onPageCount(pages);
      }}
      onLoadError={() => setFailed(true)}
      loading={
        <div className="h-[450px] sm:h-[680px] rounded-2xl border border-neutral-200/90 dark:border-[#233049] bg-white dark:bg-[#131b2e]">
          <Spinner label={isFr ? "Chargement du document…" : "Loading document…"} />
        </div>
      }
      error={
        <div className="h-[300px] rounded-2xl border border-neutral-200/90 dark:border-[#233049] bg-white dark:bg-[#131b2e] flex items-center justify-center text-center px-6">
          <p className="font-extrabold text-sm text-neutral-800 dark:text-white">
            {isFr ? "Impossible de charger le PDF" : "Unable to load the PDF"}
          </p>
        </div>
      }
      className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 lg:gap-6"
    >
      {/* Left sidebar: one thumbnail per page */}
      <div className="lg:col-span-3 flex lg:flex-col gap-2.5 sm:gap-3.5 overflow-x-auto lg:overflow-y-auto max-h-[220px] sm:max-h-[350px] lg:max-h-[750px] p-2.5 sm:p-3 bg-white dark:bg-[#131b2e] rounded-2xl border border-neutral-200/80 dark:border-[#233049] items-center shrink-0 w-full min-w-0">
        {Array.from({ length: numPages }, (_, i) => i + 1).map((pgNum) => {
          const isSelected = activePage === pgNum;
          return (
            <button
              key={pgNum}
              type="button"
              onClick={() => onSelectPage(pgNum)}
              aria-label={`Page ${pgNum}`}
              aria-current={isSelected ? "page" : undefined}
              className={`flex flex-col items-center gap-1.5 p-2 sm:p-2.5 rounded-2xl border transition-all cursor-pointer shrink-0 ${
                isSelected
                  ? "border-[#C6112F] bg-rose-50/50 dark:bg-rose-950/20 shadow-md ring-2 ring-[#C6112F]/20 scale-[1.02]"
                  : "border-neutral-200 dark:border-slate-800 hover:border-neutral-300 dark:hover:border-slate-700 bg-neutral-50 dark:bg-slate-900 hover:scale-[1.01]"
              }`}
            >
              <div className="bg-white rounded-xl overflow-hidden border border-neutral-300 dark:border-slate-700 shadow-2xs">
                <Page
                  pageNumber={pgNum}
                  width={THUMB_WIDTH}
                  renderTextLayer={false}
                  renderAnnotationLayer={false}
                  loading={<div style={{ width: THUMB_WIDTH, height: THUMB_WIDTH * 1.3 }} />}
                />
              </div>
              <span
                className={`text-[11px] sm:text-xs font-black ${
                  isSelected ? "text-[#C6112F]" : "text-neutral-500 dark:text-slate-400"
                }`}
              >
                {pgNum}
              </span>
            </button>
          );
        })}
      </div>

      {/* Right: the selected page, then the controls */}
      <div className="lg:col-span-9 flex flex-col gap-3 min-w-0">
        <div className="bg-white dark:bg-[#131b2e] rounded-2xl border border-neutral-200/90 dark:border-[#233049] shadow-md overflow-hidden p-1.5 sm:p-2">
          <div
            ref={mainRef}
            role="region"
            aria-label={title}
            className="w-full h-[450px] xs:h-[540px] sm:h-[680px] md:h-[780px] rounded-xl border border-neutral-200 dark:border-slate-800 overflow-auto bg-neutral-100 dark:bg-slate-900"
          >
            {failed ? (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-center px-6">
                <p className="font-extrabold text-sm text-neutral-800 dark:text-white">
                  {isFr ? "Impossible de charger le PDF" : "Unable to load the PDF"}
                </p>
              </div>
            ) : numPages === 0 || mainWidth === 0 ? (
              <Spinner label={loadingLabel} />
            ) : (
              <div className="p-2 flex justify-center min-w-fit">
                <Page
                  key={`${activePage}-${pageWidth}`}
                  pageNumber={Math.min(activePage, numPages)}
                  width={pageWidth}
                  renderTextLayer={false}
                  renderAnnotationLayer={false}
                  loading={<Spinner label={loadingLabel} />}
                  className="shadow-md"
                />
              </div>
            )}
          </div>
        </div>

        {controls}
      </div>
    </Document>
  );
}
