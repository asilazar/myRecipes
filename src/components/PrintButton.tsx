"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import type { UnitSystem } from "@/lib/scale";

// The ingredients card tells the print button which servings and units the cook
// picked, so the printout shows the same amounts as the page.
export const SCALE_EVENT = "recipe:scale";
export type ScaleDetail = { amount: number; units: UnitSystem };

declare global {
  interface Window {
    __recipeScale?: ScaleDetail;
  }
}

export function announceScale(detail: ScaleDetail) {
  window.__recipeScale = detail;
  window.dispatchEvent(new CustomEvent<ScaleDetail>(SCALE_EVENT, { detail }));
}

export default function PrintButton({
  recipeId,
  baseAmount,
  initialUnits,
  label,
  title,
  className,
}: {
  recipeId: string;
  baseAmount: number;
  initialUnits: UnitSystem;
  label: string;
  title: string;
  className?: string;
}) {
  const [scale, setScale] = useState<ScaleDetail>({ amount: baseAmount, units: initialUnits });

  useEffect(() => {
    if (window.__recipeScale) setScale(window.__recipeScale);
    const onScale = (e: Event) => setScale((e as CustomEvent<ScaleDetail>).detail);
    window.addEventListener(SCALE_EVENT, onScale);
    return () => window.removeEventListener(SCALE_EVENT, onScale);
  }, []);

  const params = new URLSearchParams({ units: scale.units, auto: "1" });
  if (scale.amount !== baseAmount) params.set("amount", String(scale.amount));

  return (
    <Link
      href={`/recipes/${recipeId}/print?${params}`}
      title={title}
      className={className ?? "btn-secondary"}
      prefetch={false}
    >
      <Icon name="printer" className="h-4 w-4" />
      {label}
    </Link>
  );
}
