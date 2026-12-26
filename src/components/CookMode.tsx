"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon";
import { dirOf, t, type Lang } from "@/lib/i18n";
import { scaleLine, UNITS_COOKIE, type UnitSystem } from "@/lib/scale";
import { findStepTimes, formatClock, type StepTime } from "@/lib/timers";
import { headingOf } from "@/lib/recipes";
import { useScreenOnChoice, useWakeLock } from "@/lib/useWakeLock";

type TimerState = "running" | "paused" | "ringing";

type Timer = {
  id: string;
  /** The step it was started on (-1 for the get ready page). */
  step: number;
  label: string;
  totalMs: number;
  /** When a running timer ends (ms since 1970). */
  endsAt: number;
  /** Time left when paused. */
  leftMs: number;
  state: TimerState;
};

type Saved = {
  index: number;
  checked: number[];
  timers: Timer[];
  amount: number;
  savedAt: number;
};

// A cooking session is kept on this device for half a day, so a reload or a
// locked phone doesn't lose your place or your timers.
const KEEP_MS = 12 * 60 * 60 * 1000;
// Stop ringing after five minutes if nobody taps Stop.
const RING_MAX_MS = 5 * 60 * 1000;
const MAX_SERVINGS = 200;
const tidy = (n: number) => Math.round(n * 100) / 100;

function leftMs(timer: Timer, now: number): number {
  if (timer.state === "running") return Math.max(0, timer.endsAt - now);
  if (timer.state === "paused") return timer.leftMs;
  return 0;
}

export default function CookMode({
  recipeId,
  title,
  steps,
  sections,
  ingredientLines,
  baseServings,
  initialUnits,
  lang,
}: {
  recipeId: string;
  title: string;
  steps: string[];
  /** The heading each step sits under, if the recipe has sections. */
  sections?: (string | null)[];
  ingredientLines: string[];
  baseServings: number | null;
  initialUnits: UnitSystem;
  lang: Lang;
}) {
  const tr = t(lang);
  const rtl = dirOf(lang) === "rtl";
  const storageKey = `cook:${recipeId}`;
  const recipeHref = `/recipes/${recipeId}`;

  const hasServings = !!baseServings && baseServings > 0;
  const base = hasServings ? baseServings! : 1;
  const amountStep = hasServings ? 1 : 0.5;

  // -1 is the get ready page, steps.length is the done page.
  const [index, setIndex] = useState(-1);
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const [timers, setTimers] = useState<Timer[]>([]);
  const [amount, setAmount] = useState(base);
  const [units, setUnitsState] = useState<UnitSystem>(initialUnits);
  const [now, setNow] = useState(() => Date.now());
  const [sheetOpen, setSheetOpen] = useState(false);
  const [customMin, setCustomMin] = useState(5);
  const [customOpen, setCustomOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const stepTimes = useMemo(() => steps.map((s) => findStepTimes(s)), [steps]);
  const factor = amount / base;
  const scaled = useMemo(
    () => ingredientLines.map((l) => (headingOf(l) !== null ? l : scaleLine(l, factor, units))),
    [ingredientLines, factor, units]
  );

  // ---- Keep the session on this device -------------------------------------

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const s = JSON.parse(raw) as Saved;
        if (Date.now() - s.savedAt < KEEP_MS) {
          setIndex(Math.min(Math.max(-1, s.index), steps.length));
          setChecked(new Set(s.checked));
          setTimers(s.timers ?? []);
          if (s.amount > 0) setAmount(s.amount);
        }
      }
    } catch {
      // A broken saved session just starts fresh.
    }
    setLoaded(true);
  }, [storageKey, steps.length]);

  useEffect(() => {
    if (!loaded) return;
    const s: Saved = { index, checked: [...checked], timers, amount, savedAt: Date.now() };
    try {
      localStorage.setItem(storageKey, JSON.stringify(s));
    } catch {
      // Private browsing can refuse storage. Cooking still works.
    }
  }, [loaded, storageKey, index, checked, timers, amount]);

  // ---- Sound and vibration ---------------------------------------------------

  const audioRef = useRef<AudioContext | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Phones only allow sound after a tap, so every button that may lead to a
  // timer calls this first.
  const unlockAudio = useCallback(() => {
    try {
      if (!audioRef.current) {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return;
        audioRef.current = new Ctx();
      }
      if (audioRef.current.state === "suspended") void audioRef.current.resume();
    } catch {
      // No sound on this device. Vibration and the screen still show it.
    }
  }, []);

  const beep = useCallback(() => {
    const ctx = audioRef.current;
    if (!ctx) return;
    const t0 = ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 880;
      const s = t0 + i * 0.3;
      gain.gain.setValueAtTime(0.0001, s);
      gain.gain.exponentialRampToValueAtTime(0.4, s + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, s + 0.22);
      osc.connect(gain).connect(ctx.destination);
      osc.start(s);
      osc.stop(s + 0.25);
    }
  }, []);

  // ---- Timers --------------------------------------------------------------

  const anyRunning = timers.some((x) => x.state === "running");
  const ringing = timers.filter((x) => x.state === "ringing");

  // Tick while a timer runs, and ring the ones that reached zero.
  useEffect(() => {
    if (!anyRunning) return;
    const id = setInterval(() => {
      const n = Date.now();
      setNow(n);
      setTimers((list) =>
        list.some((x) => x.state === "running" && x.endsAt <= n)
          ? list.map((x) =>
              x.state === "running" && x.endsAt <= n ? { ...x, state: "ringing", leftMs: 0 } : x
            )
          : list
      );
    }, 250);
    return () => clearInterval(id);
  }, [anyRunning]);

  // Ring until someone taps Stop (or for five minutes).
  const ringingCount = ringing.length;
  useEffect(() => {
    if (ringingCount === 0) return;
    const started = Date.now();
    const ring = () => {
      if (Date.now() - started > RING_MAX_MS) return;
      beep();
      try {
        navigator.vibrate?.([300, 150, 300]);
      } catch {
        // Not every phone can vibrate.
      }
    };
    ring();
    const id = setInterval(ring, 2000);
    return () => clearInterval(id);
  }, [ringingCount, beep]);

  // Show the nearest timer in the browser tab.
  useEffect(() => {
    const running = timers
      .filter((x) => x.state === "running")
      .sort((a, b) => a.endsAt - b.endsAt)[0];
    if (ringingCount > 0) document.title = `${tr.cookTimeUp} · ${title}`;
    else if (running) document.title = `${formatClock(leftMs(running, now) / 1000)} · ${title}`;
    else document.title = title;
  }, [timers, now, ringingCount, title, tr.cookTimeUp]);

  const startTimer = (id: string, step: number, label: string, seconds: number) => {
    unlockAudio();
    const n = Date.now();
    setNow(n);
    setTimers((list) => [
      ...list.filter((x) => x.id !== id),
      {
        id,
        step,
        label,
        totalMs: seconds * 1000,
        endsAt: n + seconds * 1000,
        leftMs: seconds * 1000,
        state: "running",
      },
    ]);
  };

  const pauseTimer = (id: string) =>
    setTimers((list) =>
      list.map((x) =>
        x.id === id && x.state === "running"
          ? { ...x, state: "paused", leftMs: Math.max(0, x.endsAt - Date.now()) }
          : x
      )
    );

  const resumeTimer = (id: string) => {
    unlockAudio();
    const n = Date.now();
    setNow(n);
    setTimers((list) =>
      list.map((x) => (x.id === id && x.state === "paused" ? { ...x, state: "running", endsAt: n + x.leftMs } : x))
    );
  };

  const addMinute = (id: string) => {
    unlockAudio();
    const n = Date.now();
    setNow(n);
    setTimers((list) =>
      list.map((x) => {
        if (x.id !== id) return x;
        if (x.state === "running") return { ...x, endsAt: x.endsAt + 60_000, totalMs: x.totalMs + 60_000 };
        if (x.state === "paused") return { ...x, leftMs: x.leftMs + 60_000, totalMs: x.totalMs + 60_000 };
        return { ...x, state: "running", endsAt: n + 60_000, totalMs: 60_000 };
      })
    );
  };

  const removeTimer = (id: string) => setTimers((list) => list.filter((x) => x.id !== id));

  // ---- Keep the screen on --------------------------------------------------

  // On by default while cooking. The cook can turn it off at the bottom, and
  // the choice is shared with the switch on the recipe page.
  const [screenWanted, setScreenWanted] = useScreenOnChoice(true);
  const wake = useWakeLock(screenWanted);

  // ---- Moving between steps ------------------------------------------------

  const go = useCallback(
    (to: number) => {
      unlockAudio();
      setCustomOpen(false);
      setIndex(Math.min(Math.max(-1, to), steps.length));
      scrollRef.current?.scrollTo({ top: 0 });
    },
    [steps.length, unlockAudio]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const forward = rtl ? "ArrowLeft" : "ArrowRight";
      const backward = rtl ? "ArrowRight" : "ArrowLeft";
      if (e.key === forward) go(index + 1);
      else if (e.key === backward) go(index - 1);
      else if (e.key === "Escape") setSheetOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, rtl]);

  // Swipe to the next step: to the left in English, to the right in Hebrew.
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    const p = e.touches[0];
    touch.current = { x: p.clientX, y: p.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const p = e.changedTouches[0];
    const dx = p.clientX - start.x;
    const dy = p.clientY - start.y;
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const forward = rtl ? dx > 0 : dx < 0;
    go(forward ? index + 1 : index - 1);
  };

  const toggleChecked = (n: number) =>
    setChecked((s) => {
      const next = new Set(s);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });

  const setUnits = (u: UnitSystem) => {
    setUnitsState(u);
    document.cookie = `${UNITS_COOKIE}=${u}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  };

  const startOver = () => {
    setChecked(new Set());
    setTimers([]);
    go(-1);
  };

  // ---- Pieces --------------------------------------------------------------

  const roundBtn =
    "flex h-10 w-10 items-center justify-center rounded-full bg-white text-lg font-medium text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50 disabled:opacity-40";

  const checklist = (
    <ul className="space-y-2">
      {scaled.map((line, n) => {
        const heading = headingOf(line);
        if (heading !== null)
          return (
            <li key={n} className="px-1 pt-3 text-sm font-semibold text-brand-700 first:pt-0" dir="auto">
              {heading}
            </li>
          );
        const on = checked.has(n);
        return (
          <li key={n}>
            <button
              type="button"
              onClick={() => toggleChecked(n)}
              aria-pressed={on}
              className={`flex w-full items-start gap-3 rounded-2xl px-3 py-3 text-start text-[17px] leading-snug ring-1 transition-colors ${
                on ? "bg-brand-50 text-stone-600 ring-brand-100" : "bg-white ring-stone-200 hover:bg-stone-50"
              }`}
            >
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ring-1 ${
                  on ? "bg-brand-600 text-white ring-brand-600" : "bg-white ring-stone-300"
                }`}
              >
                {on && <Icon name="check" className="h-4 w-4" />}
              </span>
              <span dir="auto" className={on ? "line-through decoration-stone-400" : ""}>
                {line}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  // The step text with each written time picked out.
  const stepText = (text: string, times: StepTime[]) => {
    const parts: React.ReactNode[] = [];
    let at = 0;
    times.forEach((tm, n) => {
      if (tm.start > at) parts.push(text.slice(at, tm.start));
      parts.push(
        <mark key={n} className="rounded-md bg-amber-100 px-1 text-inherit">
          {text.slice(tm.start, tm.end)}
        </mark>
      );
      at = tm.end;
    });
    if (at < text.length) parts.push(text.slice(at));
    return parts;
  };

  const timerControls = (tm: Timer, big = false) => {
    const left = leftMs(tm, now);
    const ring = tm.state === "ringing";
    return (
      <div
        className={`flex items-center gap-2 rounded-2xl px-3 py-2 ring-1 ${
          ring ? "animate-pulse bg-red-50 ring-red-300" : "bg-white ring-stone-200"
        } ${big ? "py-3" : ""}`}
      >
        <Icon name="timer" className={`h-5 w-5 shrink-0 ${ring ? "text-red-600" : "text-brand-600"}`} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-xs text-stone-600" dir="auto">
            {tm.label}
          </div>
          <div
            className={`font-semibold tabular-nums ${big ? "text-2xl" : "text-lg"} ${
              ring ? "text-red-700" : tm.state === "paused" ? "text-stone-600" : ""
            }`}
            dir="ltr"
          >
            {ring ? tr.cookTimeUp : formatClock(left / 1000)}
          </div>
        </div>
        {ring ? (
          <>
            <button type="button" onClick={() => addMinute(tm.id)} className="btn-secondary px-3">
              {tr.cookPlusMinute}
            </button>
            <button
              type="button"
              onClick={() => removeTimer(tm.id)}
              className="inline-flex items-center rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              {tr.cookStopAlarm}
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={() => addMinute(tm.id)} className="btn-secondary px-3">
              {tr.cookPlusMinute}
            </button>
            <button
              type="button"
              onClick={() => (tm.state === "running" ? pauseTimer(tm.id) : resumeTimer(tm.id))}
              aria-label={tm.state === "running" ? tr.cookPause : tr.cookResume}
              title={tm.state === "running" ? tr.cookPause : tr.cookResume}
              className={roundBtn}
            >
              <Icon name={tm.state === "running" ? "pause" : "play"} className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => removeTimer(tm.id)}
              aria-label={tr.cookCancel}
              title={tr.cookCancel}
              className={roundBtn}
            >
              <Icon name="x" className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    );
  };

  const customTimer = (step: number) =>
    customOpen ? (
      <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-stone-50 p-3">
        <button
          type="button"
          className={roundBtn}
          aria-label={tr.fewer}
          disabled={customMin <= 1}
          onClick={() => setCustomMin((m) => Math.max(1, m - (m > 10 ? 5 : 1)))}
        >
          −
        </button>
        <span className="min-w-[7ch] text-center font-semibold tabular-nums">{tr.cookMinutes(customMin)}</span>
        <button
          type="button"
          className={roundBtn}
          aria-label={tr.more}
          disabled={customMin >= 600}
          onClick={() => setCustomMin((m) => Math.min(600, m + (m >= 10 ? 5 : 1)))}
        >
          +
        </button>
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            const label =
              step >= 0 ? `${tr.cookStepShort(step + 1)} · ${tr.cookLen(customMin * 60)}` : tr.cookTimer;
            startTimer(`c-${Date.now()}`, step, label, customMin * 60);
            setCustomOpen(false);
          }}
        >
          <Icon name="play" className="h-4 w-4" filled />
          {tr.cookStart}
        </button>
      </div>
    ) : (
      <button
        type="button"
        onClick={() => {
          unlockAudio();
          setCustomOpen(true);
        }}
        className="inline-flex items-center gap-1.5 text-sm text-brand-700 hover:underline"
      >
        <Icon name="timer" className="h-4 w-4" />
        {tr.cookAddTimer}
      </button>
    );

  // ---- Pages ---------------------------------------------------------------

  let body: React.ReactNode;
  if (index < 0) {
    body = (
      <div className="space-y-5">
        <div>
          <h2 className="text-2xl font-semibold">{tr.cookGetReady}</h2>
          {scaled.length > 0 && <p className="mt-1 text-stone-600">{tr.cookGetReadyHelp}</p>}
        </div>

        <div className="space-y-3 rounded-2xl bg-white p-3 ring-1 ring-stone-200">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-medium text-stone-700">
              {hasServings ? tr.servingsLabel : tr.amountLabel}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className={roundBtn}
                aria-label={tr.fewer}
                disabled={amount <= amountStep}
                onClick={() => setAmount((a) => Math.max(amountStep, tidy(a - amountStep)))}
              >
                −
              </button>
              <span className="min-w-[3ch] text-center font-semibold tabular-nums" aria-live="polite">
                {hasServings ? amount : `×${amount}`}
              </span>
              <button
                type="button"
                className={roundBtn}
                aria-label={tr.more}
                disabled={amount >= MAX_SERVINGS}
                onClick={() => setAmount((a) => Math.min(MAX_SERVINGS, tidy(a + amountStep)))}
              >
                +
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={tr.unitsLabel}>
            {(
              [
                ["original", tr.unitOriginal],
                ["metric", tr.unitMetric],
                ["us", tr.unitUs],
              ] as [UnitSystem, string][]
            ).map(([u, label]) => (
              <button
                key={u}
                type="button"
                role="radio"
                aria-checked={u === units}
                onClick={() => setUnits(u)}
                className={`chip text-xs ${
                  u === units ? "bg-brand-600 text-white" : "bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-100"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {amount !== base && <p className="text-xs text-stone-600">{tr.stepsNotScaled}</p>}
        </div>

        {scaled.length > 0 && checklist}
      </div>
    );
  } else if (index >= steps.length) {
    body = (
      <div className="flex flex-col items-center py-10 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-600 text-white">
          <Icon name="check" className="h-9 w-9" />
        </span>
        <h2 className="mt-5 text-2xl font-semibold">{steps.length > 0 ? tr.cookDone : tr.cookNoSteps}</h2>
        {timers.length > 0 && <p className="mt-2 text-stone-600">{tr.cookDoneHelp}</p>}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href={recipeHref} className="btn-primary">
            {tr.cookBackToRecipe}
          </Link>
          <button type="button" onClick={startOver} className="btn-secondary">
            {tr.cookStartOver}
          </button>
        </div>
      </div>
    );
  } else {
    const text = steps[index];
    const times = stepTimes[index];
    body = (
      <div className="space-y-6">
        <div className="text-sm font-medium text-brand-700">
          {tr.cookStepOf(index + 1, steps.length)}
          {sections?.[index] && (
            <span className="text-stone-600" dir="auto">
              {" · "}
              {sections[index]}
            </span>
          )}
        </div>
        <p className="text-2xl leading-snug md:text-3xl md:leading-snug" dir="auto">
          {stepText(text, times)}
        </p>

        {times.length > 0 && (
          <div className="space-y-2">
            {times.map((tm) => {
              const id = `${index}-${tm.start}`;
              const live = timers.find((x) => x.id === id);
              if (live) return <div key={id}>{timerControls(live, true)}</div>;
              const len = tr.cookLen(tm.seconds);
              return (
                <div key={id}>
                  <button
                    type="button"
                    onClick={() =>
                      startTimer(id, index, `${tr.cookStepShort(index + 1)} · ${tm.text}`, tm.seconds)
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 px-5 py-4 text-lg font-medium text-white hover:bg-brand-700"
                  >
                    <Icon name="timer" className="h-6 w-6" />
                    {tr.cookStartTimer(len)}
                  </button>
                  {tm.maxSeconds && (
                    <p className="mt-1.5 text-center text-xs text-stone-600">
                      {tr.cookRangeHint(tr.cookLen(tm.maxSeconds))}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div>{customTimer(index)}</div>
      </div>
    );
  }

  // Timers stay in view at the bottom, except the ones already shown under this step.
  const trayTimers = timers.filter((x) => {
    if (index < 0 || index >= steps.length) return true;
    return x.step !== index || x.id.startsWith("c-");
  });

  const atEnd = index >= steps.length;
  const nextLabel = index < 0 ? tr.cookBegin : index === steps.length - 1 ? tr.cookFinish : tr.cookNext;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-cream" dir={dirOf(lang)}>
      {/* Top bar */}
      <div className="border-b border-stone-200/70 bg-cream pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <Link
            href={recipeHref}
            aria-label={tr.cookClose}
            title={tr.cookClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white ring-1 ring-stone-200 hover:bg-stone-50"
          >
            <Icon name="x" className="h-5 w-5" />
          </Link>
          <div className="min-w-0 flex-1">
            <div className="truncate font-semibold" dir="auto">
              {title}
            </div>
            <div className="text-xs text-stone-600">
              {index < 0 ? tr.cookGetReady : atEnd ? tr.cookFinish : tr.cookStepOf(index + 1, steps.length)}
            </div>
          </div>
          {index >= 0 && scaled.length > 0 && (
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="btn-secondary shrink-0 px-3"
            >
              <Icon name="list" className="h-4 w-4" />
              {tr.cookShowIngredients}
            </button>
          )}
        </div>
        {/* Progress */}
        <div className="mx-auto flex max-w-3xl gap-1 px-4 pb-2" aria-hidden="true">
          {steps.map((_, n) => (
            <span
              key={n}
              className={`h-1 flex-1 rounded-full ${n <= index ? "bg-brand-600" : "bg-stone-200"}`}
            />
          ))}
        </div>
      </div>

      {/* Ringing banner */}
      {ringing.length > 0 && (
        <div className="bg-red-600 text-white">
          <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
            <Icon name="timer" className="h-6 w-6 shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="font-semibold">{tr.cookTimeUp}</div>
              <div className="truncate text-sm opacity-90" dir="auto">
                {ringing.map((x) => x.label).join(" · ")}
              </div>
            </div>
            <button
              type="button"
              onClick={() => ringing.forEach((x) => removeTimer(x.id))}
              className="rounded-full bg-white px-5 py-2 font-semibold text-red-700"
            >
              {tr.cookStopAlarm}
            </button>
          </div>
        </div>
      )}

      {/* Step */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div className="mx-auto max-w-3xl px-4 py-6">{body}</div>
      </div>

      {/* Timers and buttons */}
      <div className="border-t border-stone-200/70 bg-cream pb-safe">
        <div className="mx-auto max-w-3xl space-y-2 px-4 pt-3">
          {trayTimers.length > 0 && (
            <div className="max-h-48 space-y-2 overflow-y-auto">
              {trayTimers.map((x) => (
                <div key={x.id}>{timerControls(x)}</div>
              ))}
            </div>
          )}
          <div className="flex items-center gap-3 pb-3">
            <button
              type="button"
              onClick={() => go(index - 1)}
              disabled={index < 0}
              className="flex h-14 items-center justify-center gap-1 rounded-2xl bg-white px-5 font-medium ring-1 ring-stone-200 hover:bg-stone-50 disabled:opacity-40"
            >
              <Icon name={rtl ? "chevronRight" : "chevronLeft"} className="h-5 w-5" />
              {tr.cookBack}
            </button>
            {!atEnd ? (
              <button
                type="button"
                onClick={() => go(index + 1)}
                className="flex h-14 flex-1 items-center justify-center gap-1 rounded-2xl bg-brand-600 px-5 text-lg font-medium text-white hover:bg-brand-700"
              >
                {nextLabel}
                <Icon name={rtl ? "chevronLeft" : "chevronRight"} className="h-5 w-5" />
              </button>
            ) : (
              <Link
                href={recipeHref}
                className="flex h-14 flex-1 items-center justify-center rounded-2xl bg-brand-600 px-5 text-lg font-medium text-white hover:bg-brand-700"
              >
                {tr.cookBackToRecipe}
              </Link>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 pb-2 text-center text-[11px] text-stone-600">
            {wake !== "unsupported" && (
              <button
                type="button"
                role="switch"
                aria-checked={screenWanted}
                onClick={() => setScreenWanted(!screenWanted)}
                title={tr.screenOnHelp}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${
                  screenWanted ? "bg-amber-100 text-amber-900 ring-amber-300" : "bg-white text-stone-700 ring-stone-300"
                }`}
              >
                <Icon name={screenWanted ? "sun" : "moon"} className="h-3.5 w-3.5" />
                {tr.screenOn}
                <span
                  aria-hidden="true"
                  className={`relative inline-block h-4 w-7 rounded-full ${screenWanted ? "bg-amber-500" : "bg-stone-300"}`}
                >
                  <span
                    className={`absolute top-0.5 h-3 w-3 rounded-full bg-white shadow ${
                      screenWanted ? "end-0.5" : "start-0.5"
                    }`}
                  />
                </span>
              </button>
            )}
            {wake === "on" && <span>{tr.cookScreenOn}</span>}
            {wake === "failed" && <span>{tr.screenOnFailed}</span>}
            {timers.length > 0 && <span>{tr.cookKeepOpen}</span>}
          </div>
        </div>
      </div>

      {/* Ingredients sheet */}
      {sheetOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/30 md:items-center md:justify-center" onClick={() => setSheetOpen(false)}>
          <div
            className="max-h-[80vh] w-full overflow-y-auto rounded-t-3xl bg-cream p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:max-w-lg md:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={tr.cookShowIngredients}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">{tr.cookShowIngredients}</h2>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label={tr.cookCloseList}
                title={tr.cookCloseList}
                className={roundBtn}
              >
                <Icon name="x" className="h-4 w-4" />
              </button>
            </div>
            {checklist}
          </div>
        </div>
      )}
    </div>
  );
}
