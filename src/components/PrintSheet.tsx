"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import { headingOf, type Step } from "@/lib/recipes";
import type { ShopItem } from "@/lib/shopping";

export type PrintSheetLabels = {
  ingredients: string;
  instructions: string;
  notes: string;
  shoppingList: string;
  shoppingCut: string;
  printPreview: string;
  printNow: string;
  printBack: string;
  printFitsHint: string;
};

// Font sizes, in CSS pixels, the sheet may use. The largest that fits one page wins.
const MIN_FONT = 7.5;
const MAX_FONT = 15;

const plain = (s: string) => s.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/^[-*•·]\s+/, "");

export default function PrintSheet({
  lang,
  dir,
  autoPrint,
  backHref,
  title,
  meta,
  ingredientLines,
  steps,
  notes,
  shopping,
  labels,
}: {
  lang: string;
  dir: "rtl" | "ltr";
  autoPrint: boolean;
  backHref: string;
  title: string;
  meta: string[];
  ingredientLines: string[];
  steps: Step[];
  notes: string[];
  shopping: { title: string; items: ShopItem[] }[];
  labels: PrintSheetLabels;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const printedRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [sheetHeight, setSheetHeight] = useState(0);

  // Pick the largest font size at which everything fits on the page.
  const fit = useCallback(() => {
    const sheet = sheetRef.current;
    const content = contentRef.current;
    if (!sheet || !content) return;
    const style = getComputedStyle(sheet);
    const room =
      sheet.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom) - 2;
    const fits = (px: number) => {
      sheet.style.fontSize = `${px}px`;
      return content.scrollHeight <= room;
    };
    let lo = MIN_FONT;
    let hi = MAX_FONT;
    if (fits(hi)) return;
    for (let i = 0; i < 10; i++) {
      const mid = (lo + hi) / 2;
      if (fits(mid)) lo = mid;
      else hi = mid;
    }
    sheet.style.fontSize = `${lo}px`;
  }, []);

  // On screen, shrink the paper to the window's width. Printing ignores this.
  const resize = useCallback(() => {
    const frame = frameRef.current;
    const sheet = sheetRef.current;
    if (!frame || !sheet) return;
    const z = Math.min(1, frame.clientWidth / sheet.offsetWidth);
    setZoom(z);
    setSheetHeight(sheet.offsetHeight * z);
  }, []);

  useLayoutEffect(() => {
    fit();
    resize();
  }, [fit, resize]);

  useEffect(() => {
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (cancelled) return;
      fit();
      resize();
      setReady(true);
    });
    window.addEventListener("resize", resize);
    return () => {
      cancelled = true;
      window.removeEventListener("resize", resize);
    };
  }, [fit, resize]);

  // Opened from the print button: open the print window once the page is laid out.
  useEffect(() => {
    if (!ready || !autoPrint || printedRef.current) return;
    printedRef.current = true;
    const url = new URL(window.location.href);
    url.searchParams.delete("auto");
    window.history.replaceState(window.history.state, "", url);
    const timer = window.setTimeout(() => window.print(), 250);
    return () => window.clearTimeout(timer);
  }, [ready, autoPrint]);

  const many = shopping.reduce((n, g) => n + g.items.length + 1, 0);

  return (
    <div className="print-page">
      {/* One A4 page with no browser margins, so no address or date is printed on it. */}
      <style>{"@page { size: A4; margin: 0; }"}</style>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <Link href={backHref} className="text-sm text-brand-700 hover:underline">
            {labels.printBack}
          </Link>
          <h1 className="text-xl font-semibold">{labels.printPreview}</h1>
          <p className="text-sm text-stone-600">{labels.printFitsHint}</p>
        </div>
        <button type="button" onClick={() => window.print()} className="btn-primary">
          <Icon name="printer" className="h-4 w-4" />
          {labels.printNow}
        </button>
      </div>

      <div
        ref={frameRef}
        className="print-frame"
        style={{ height: sheetHeight ? `${sheetHeight}px` : undefined }}
      >
        <div
          ref={sheetRef}
          className="print-sheet"
          lang={lang}
          dir={dir}
          style={{ transform: zoom < 1 ? `scale(${zoom})` : undefined }}
        >
          <div ref={contentRef} className="print-content">
            <header className="ps-header">
              <h2 className="ps-title" dir="auto">
                {title}
              </h2>
              {meta.length > 0 && <p className="ps-meta">{meta.join(" · ")}</p>}
            </header>

            <div className="ps-body">
              <section className="ps-ingredients">
                <h3 className="ps-h">{labels.ingredients}</h3>
                <ul>
                  {ingredientLines.map((l, n) => {
                    const h = headingOf(l);
                    return h !== null ? (
                      <li key={n} className="ps-sub" dir="auto">
                        {h}
                      </li>
                    ) : (
                      <li key={n} className="ps-ing" dir="auto">
                        {l}
                      </li>
                    );
                  })}
                </ul>
              </section>

              <section className="ps-steps">
                <h3 className="ps-h">{labels.instructions}</h3>
                <ol>
                  {steps.map((s, n) => (
                    <li key={n}>
                      {s.section && s.section !== steps[n - 1]?.section && (
                        <span className="ps-sub" dir="auto">
                          {s.section}
                        </span>
                      )}
                      <span className="ps-step">
                        <span className="ps-num">{n + 1}</span>
                        <span dir="auto">{s.text}</span>
                      </span>
                    </li>
                  ))}
                </ol>
                {notes.length > 0 && (
                  <div className="ps-notes">
                    <h3 className="ps-h">{labels.notes}</h3>
                    {notes.map((l, n) => {
                      const h = headingOf(l);
                      return (
                        <p key={n} className={h !== null ? "ps-sub" : undefined} dir="auto">
                          {h ?? plain(l)}
                        </p>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>

            {shopping.length > 0 && (
              <section className="ps-shop">
                <div className="ps-shop-head">
                  <h3 className="ps-h">
                    <Icon name="basket" className="ps-icon" />
                    {labels.shoppingList}
                  </h3>
                  <span className="ps-cut">✂ {labels.shoppingCut}</span>
                </div>
                <div className={`ps-shop-cols ${many > 14 ? "ps-cols-3" : "ps-cols-2"}`}>
                  {shopping.map((g) => (
                    <div key={g.title} className="ps-group">
                      <h4>{g.title}</h4>
                      <ul>
                        {g.items.map((it, n) => (
                          <li key={n} className={it.optional ? "ps-optional" : undefined} dir="auto">
                            <span className="ps-box" aria-hidden="true" />
                            <span>{it.text}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <p className="ps-foot" dir="ltr">
              myRecipes
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
