"use client";

import { useEffect, useState } from "react";
import { scaleLine, UNITS_COOKIE, type UnitSystem } from "@/lib/scale";
import { headingOf } from "@/lib/recipes";
import { announceScale } from "@/components/PrintButton";

export type IngredientsCardLabels = {
  ingredients: string;
  servingsLabel: string;
  amountLabel: string;
  fewer: string;
  more: string;
  reset: string;
  unitsLabel: string;
  unitOriginal: string;
  unitMetric: string;
  unitUs: string;
  cupsApprox: string;
  stepsNotScaled: string;
};

const MAX_SERVINGS = 200;

// Round to a tidy number, so 1.5000000001 shows as 1.5.
const tidy = (n: number) => Math.round(n * 100) / 100;

export default function IngredientsCard({
  lines,
  baseServings,
  initialUnits,
  labels,
}: {
  lines: string[];
  baseServings: number | null;
  initialUnits: UnitSystem;
  labels: IngredientsCardLabels;
}) {
  // With a servings count, the control counts servings. Without one, it is a multiplier.
  const hasServings = !!baseServings && baseServings > 0;
  const base = hasServings ? baseServings! : 1;
  const step = hasServings ? 1 : 0.5;
  const [amount, setAmount] = useState(base);
  const [units, setUnitsState] = useState<UnitSystem>(initialUnits);

  // Let the print button print the same amounts.
  useEffect(() => {
    announceScale({ amount, units });
  }, [amount, units]);

  const factor = amount / base;
  const changed = amount !== base;

  const setUnits = (u: UnitSystem) => {
    setUnitsState(u);
    // Remember the choice on this device for every recipe.
    document.cookie = `${UNITS_COOKIE}=${u}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  };

  const options: [UnitSystem, string][] = [
    ["original", labels.unitOriginal],
    ["metric", labels.unitMetric],
    ["us", labels.unitUs],
  ];

  const roundBtn =
    "flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg font-medium text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50 disabled:opacity-40";

  return (
    <section className="card p-5 md:sticky md:top-24 md:self-start">
      <h2 className="mb-3 text-lg font-semibold">{labels.ingredients}</h2>

      <div className="mb-4 space-y-3 rounded-2xl bg-stone-50 p-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-stone-700">
            {hasServings ? labels.servingsLabel : labels.amountLabel}
          </span>
          <div className="flex items-center gap-2">
            {changed && (
              <button
                type="button"
                onClick={() => setAmount(base)}
                className="text-xs text-brand-700 underline-offset-2 hover:underline"
              >
                {labels.reset}
              </button>
            )}
            <button
              type="button"
              aria-label={labels.fewer}
              title={labels.fewer}
              className={roundBtn}
              disabled={amount <= step}
              onClick={() => setAmount((a) => Math.max(step, tidy(a - step)))}
            >
              −
            </button>
            <span className="min-w-[3ch] text-center text-base font-semibold tabular-nums" aria-live="polite">
              {hasServings ? amount : `×${amount}`}
            </span>
            <button
              type="button"
              aria-label={labels.more}
              title={labels.more}
              className={roundBtn}
              disabled={amount >= MAX_SERVINGS}
              onClick={() => setAmount((a) => Math.min(MAX_SERVINGS, tidy(a + step)))}
            >
              +
            </button>
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-stone-700">{labels.unitsLabel}</span>
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={labels.unitsLabel}>
            {options.map(([u, label]) => (
              <button
                key={u}
                type="button"
                role="radio"
                aria-checked={u === units}
                onClick={() => setUnits(u)}
                className={`chip text-xs ${
                  u === units
                    ? "bg-brand-600 text-white"
                    : "bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-100"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {lines.length > 0 ? (
        <ul className="space-y-2 text-[15px] leading-relaxed">
          {lines.map((l, n) => {
            const heading = headingOf(l);
            if (heading !== null)
              return (
                <li key={n} className="pt-2 text-sm font-semibold text-brand-700 first:pt-0" dir="auto">
                  {heading}
                </li>
              );
            return (
              <li key={n} className="flex gap-3" dir="auto">
                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                <span>{scaleLine(l, factor, units)}</span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-stone-600">—</p>
      )}

      {lines.length > 0 && (units === "us" || changed) && (
        <div className="mt-4 space-y-1 text-xs text-stone-600">
          {units === "us" && <p>{labels.cupsApprox}</p>}
          {changed && <p>{labels.stepsNotScaled}</p>}
        </div>
      )}
    </section>
  );
}
