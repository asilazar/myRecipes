// Find the waiting times written in a recipe step ("bake 30–35 minutes",
// "אופים כ-25 דקות", "an hour"), so cooking mode can offer a timer for each.
// Works on English and Hebrew text. No server-only imports, so the browser can use it.

export type StepTime = {
  /** Where the phrase starts and ends in the step text. */
  start: number;
  end: number;
  /** The phrase as written, e.g. "30–35 minutes". */
  text: string;
  /** Timer length in seconds. For a range, the shorter end, so you check early. */
  seconds: number;
  /** The longer end of a range, in seconds, when the step gives a range. */
  maxSeconds: number | null;
};

const VULGAR: Record<string, number> = { "½": 0.5, "¼": 0.25, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3 };

function num(s: string): number {
  const t = s.trim();
  // "1½" or "1 ½"
  const mixed = t.match(/^(\d+)\s*([½¼¾⅓⅔])$/);
  if (mixed) return Number(mixed[1]) + VULGAR[mixed[2]];
  if (VULGAR[t] !== undefined) return VULGAR[t];
  return Number(t.replace(",", "."));
}

const N = "(?:\\d+(?:[.,]\\d+)?(?:\\s*[½¼¾⅓⅔])?|[½¼¾⅓⅔])";
const RANGE_SEP = "\\s*(?:-|–|—|to|or|עד|או)\\s*";

// Seconds in one of each unit word.
const UNIT_SECONDS: [RegExp, number][] = [
  [/^(?:hours?|hrs?|h|שעות|שעה|שע['׳]?)$/i, 3600],
  [/^(?:minutes?|mins?|min|m|דקות|דקה|דק['׳]?)$/i, 60],
  [/^(?:seconds?|secs?|sec|s|שניות|שנייה|שניה)$/i, 1],
];
const UNIT_WORD =
  "hours?|hrs?|minutes?|mins?|min|seconds?|secs?|sec|שעות|שעה|שע['׳]|דקות|דקה|דק['׳]|שניות|שנייה|שניה";

function unitSeconds(word: string): number {
  for (const [re, s] of UNIT_SECONDS) if (re.test(word)) return s;
  return 0;
}

// "30–35 minutes", "1½ hours", "20 to 22 דקות", "10 min".
// Not inside a longer word, so "1 hour" doesn't match in "11 hours" twice.
const NUMERIC_RE = new RegExp(
  `(?<![\\p{L}\\d])(${N})(?:${RANGE_SEP}(${N}))?\\s*-?\\s*(${UNIT_WORD})(?![\\p{L}])`,
  "giu"
);

// Times written as words.
const WORD_TIMES: [RegExp, number][] = [
  [/(?<![\p{L}])(?:an? hour and a half|one and a half hours|שעה וחצי)(?![\p{L}])/giu, 5400],
  [/(?<![\p{L}])(?:half an hour|half-hour|חצי שעה)(?![\p{L}])/giu, 1800],
  [/(?<![\p{L}])(?:a quarter of an hour|quarter of an hour|רבע שעה)(?![\p{L}])/giu, 900],
  [/(?<![\p{L}])(?:an hour|one hour|כשעה|שעה)(?![\p{L}])/giu, 3600],
  [/(?<![\p{L}])(?:two hours|שעתיים|כשעתיים)(?![\p{L}])/giu, 7200],
  [/(?<![\p{L}])(?:a minute|one minute|כדקה)(?![\p{L}])/giu, 60],
  [/(?<![\p{L}])(?:a couple of minutes|two minutes|שתי דקות|כשתי דקות|דקותיים)(?![\p{L}])/giu, 120],
];

const MAX_SECONDS = 24 * 3600;

export function findStepTimes(step: string): StepTime[] {
  const found: StepTime[] = [];
  const overlaps = (s: number, e: number) => found.some((f) => s < f.end && e > f.start);

  for (const m of step.matchAll(NUMERIC_RE)) {
    const start = m.index ?? 0;
    const end = start + m[0].length;
    const per = unitSeconds(m[3]);
    const a = num(m[1]);
    const b = m[2] ? num(m[2]) : null;
    if (!per || !Number.isFinite(a) || a <= 0) continue;
    const lo = Math.round(Math.min(a, b ?? a) * per);
    const hi = b !== null ? Math.round(Math.max(a, b) * per) : null;
    if (lo > MAX_SECONDS) continue;
    found.push({ start, end, text: m[0], seconds: lo, maxSeconds: hi && hi !== lo ? hi : null });
  }

  for (const [re, seconds] of WORD_TIMES) {
    for (const m of step.matchAll(re)) {
      const start = m.index ?? 0;
      const end = start + m[0].length;
      if (overlaps(start, end)) continue;
      found.push({ start, end, text: m[0], seconds, maxSeconds: null });
    }
  }

  return found.sort((x, y) => x.start - y.start);
}

/** "1:05:00", "12:30", "0:45" */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h > 0 ? String(m).padStart(2, "0") : String(m);
  return `${h > 0 ? `${h}:` : ""}${mm}:${String(sec).padStart(2, "0")}`;
}
