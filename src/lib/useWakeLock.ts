"use client";

import { useEffect, useState } from "react";

// Keeps the phone's screen from turning off (the browser's Screen Wake Lock).
// The browser drops the lock whenever the page is hidden, so it is asked for
// again each time the page comes back into view.

type Sentinel = {
  released: boolean;
  release: () => Promise<void>;
  addEventListener: (type: "release", fn: () => void) => void;
};
type WakeLockApi = { request: (type: "screen") => Promise<Sentinel> };

// One choice for the whole site, kept on this device.
export const SCREEN_ON_KEY = "screen-on";
export const SCREEN_ON_EVENT = "screen-on:change";

function api(): WakeLockApi | undefined {
  if (typeof navigator === "undefined") return undefined;
  return (navigator as unknown as { wakeLock?: WakeLockApi }).wakeLock;
}

export function wakeLockSupported(): boolean {
  return !!api();
}

/** The saved choice: true, false, or null when the cook never picked. */
export function readScreenOnChoice(): boolean | null {
  try {
    const v = localStorage.getItem(SCREEN_ON_KEY);
    return v === "on" ? true : v === "off" ? false : null;
  } catch {
    return null;
  }
}

export function saveScreenOnChoice(on: boolean) {
  try {
    localStorage.setItem(SCREEN_ON_KEY, on ? "on" : "off");
  } catch {
    // Private browsing can refuse storage. The switch still works on this page.
  }
  window.dispatchEvent(new CustomEvent<boolean>(SCREEN_ON_EVENT, { detail: on }));
}

/**
 * The cook's choice for this page. `fallback` is used until they pick:
 * cooking mode starts with the screen on, the recipe page with it off.
 */
export function useScreenOnChoice(fallback: boolean): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(fallback);
  useEffect(() => {
    const saved = readScreenOnChoice();
    if (saved !== null) setOn(saved);
    const onChange = (e: Event) => setOn((e as CustomEvent<boolean>).detail);
    window.addEventListener(SCREEN_ON_EVENT, onChange);
    return () => window.removeEventListener(SCREEN_ON_EVENT, onChange);
  }, []);
  return [on, saveScreenOnChoice];
}

export type WakeState = "off" | "on" | "unsupported" | "failed";

/** Holds the screen on while `enabled` is true. */
export function useWakeLock(enabled: boolean): WakeState {
  const [state, setState] = useState<WakeState>("off");

  useEffect(() => {
    const wl = api();
    if (!wl) {
      setState(enabled ? "unsupported" : "off");
      return;
    }
    if (!enabled) {
      setState("off");
      return;
    }
    let sentinel: Sentinel | null = null;
    let stopped = false;
    let pending = false;
    const request = async () => {
      if (stopped || pending || document.visibilityState !== "visible") return;
      if (sentinel && !sentinel.released) return;
      pending = true;
      try {
        const s = await wl.request("screen");
        if (stopped) {
          void s.release().catch(() => {});
          return;
        }
        sentinel = s;
        setState("on");
        s.addEventListener("release", () => {
          // Released by the browser (page hidden, battery saver). Ask again
          // once the page is back.
          if (!stopped && document.visibilityState === "visible") void request();
        });
      } catch {
        if (!stopped) setState("failed");
      } finally {
        pending = false;
      }
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void request();
    };
    void request();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stopped = true;
      document.removeEventListener("visibilitychange", onVisible);
      void sentinel?.release().catch(() => {});
      sentinel = null;
    };
  }, [enabled]);

  return state;
}
