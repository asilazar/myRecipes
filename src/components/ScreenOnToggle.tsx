"use client";

import Icon from "@/components/Icon";
import { useScreenOnChoice, useWakeLock } from "@/lib/useWakeLock";

export type ScreenOnLabels = {
  screenOn: string;
  screenOnHelp: string;
  screenOnActive: string;
  screenOnUnsupported: string;
  screenOnFailed: string;
};

/**
 * A switch that keeps the phone's screen on while the recipe is open.
 * `fallback` is the setting before the cook ever picks one.
 */
export default function ScreenOnToggle({
  labels,
  fallback = false,
  className,
  compact = false,
}: {
  labels: ScreenOnLabels;
  fallback?: boolean;
  className?: string;
  /** A small chip with no line under it (for cooking mode's top bar). */
  compact?: boolean;
}) {
  const [on, setOn] = useScreenOnChoice(fallback);
  const state = useWakeLock(on);

  const note =
    state === "unsupported"
      ? labels.screenOnUnsupported
      : state === "failed"
        ? labels.screenOnFailed
        : state === "on"
          ? labels.screenOnActive
          : null;

  const button = (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => setOn(!on)}
      title={labels.screenOnHelp}
      className={
        className ??
        `inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ring-1 transition-colors ${
          on ? "bg-amber-100 text-amber-900 ring-amber-300" : "bg-white text-stone-700 ring-stone-300 hover:bg-stone-50"
        }`
      }
    >
      <Icon name={on ? "sun" : "moon"} className="h-4 w-4" />
      {labels.screenOn}
      <span
        aria-hidden="true"
        className={`relative inline-block h-5 w-9 shrink-0 rounded-full transition-colors ${
          on ? "bg-amber-500" : "bg-stone-300"
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
            on ? "end-0.5" : "start-0.5"
          }`}
        />
      </span>
    </button>
  );

  if (compact) return button;
  return (
    <div className="flex flex-col items-center gap-1 md:items-start">
      {button}
      {note && (
        <p className="text-xs text-stone-600" aria-live="polite">
          {note}
        </p>
      )}
    </div>
  );
}
