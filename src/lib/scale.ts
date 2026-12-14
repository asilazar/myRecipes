// Scale the amounts in free-text ingredient lines, and show them in the unit
// system the cook picked. Works on English and Hebrew lines.
// This file has no server-only imports, so client components can use it too.

export type UnitSystem = "original" | "metric" | "us";
export const UNIT_SYSTEMS: UnitSystem[] = ["original", "metric", "us"];
export const DEFAULT_UNITS: UnitSystem = "original";
export const UNITS_COOKIE = "units";

export function isUnitSystem(v: unknown): v is UnitSystem {
  return v === "original" || v === "metric" || v === "us";
}

type Unit = "g" | "kg" | "oz" | "lb" | "ml" | "l" | "tsp" | "tbsp" | "cup" | "floz";

const MASS: Partial<Record<Unit, number>> = { g: 1, kg: 1000, oz: 28.3495, lb: 453.592 };
// One cup is 240 ml, as in Israeli and US recipes.
const VOLUME: Partial<Record<Unit, number>> = {
  ml: 1, l: 1000, tsp: 5, tbsp: 15, cup: 240, floz: 29.5735,
};
const METRIC_UNITS = new Set<Unit>(["g", "kg", "ml", "l"]);
const US_UNITS = new Set<Unit>(["cup", "tsp", "tbsp", "oz", "lb", "floz"]);

// Words for each unit as cooks write them. Longest first, so "cups" wins over "cup".
const UNIT_WORDS: [string, Unit][] = (
  [
    ["fluid ounces", "floz"], ["fluid ounce", "floz"], ["fl. oz", "floz"], ["fl oz", "floz"],
    ["tablespoons", "tbsp"], ["tablespoon", "tbsp"], ["tbsp", "tbsp"], ["tbs", "tbsp"],
    ["teaspoons", "tsp"], ["teaspoon", "tsp"], ["tsp", "tsp"],
    ["cups", "cup"], ["cup", "cup"],
    ["kilograms", "kg"], ["kilogram", "kg"], ["kilos", "kg"], ["kilo", "kg"], ["kg", "kg"],
    ["grams", "g"], ["gram", "g"], ["grammes", "g"], ["gramme", "g"], ["gr", "g"], ["g", "g"],
    ["milliliters", "ml"], ["milliliter", "ml"], ["millilitres", "ml"], ["millilitre", "ml"], ["ml", "ml"],
    ["liters", "l"], ["liter", "l"], ["litres", "l"], ["litre", "l"], ["l", "l"],
    ["ounces", "oz"], ["ounce", "oz"], ["oz", "oz"],
    ["pounds", "lb"], ["pound", "lb"], ["lbs", "lb"], ["lb", "lb"],
    ["כוסות", "cup"], ["כוס", "cup"],
    ["כפיות", "tsp"], ["כפית", "tsp"],
    ["כפות", "tbsp"], ["כף", "tbsp"],
    ["קילוגרם", "kg"], ["קילו", "kg"], ['ק"ג', "kg"], ["ק״ג", "kg"],
    ["גרם", "g"], ["גר'", "g"], ["גר׳", "g"], ["ג'", "g"], ["ג׳", "g"],
    ['מ"ל', "ml"], ["מ״ל", "ml"],
    ["ליטרים", "l"], ["ליטר", "l"],
  ] as [string, Unit][]
).sort((a, b) => b[0].length - a[0].length);

const UNIT_LOOKUP = new Map(UNIT_WORDS.map(([w, u]) => [w.toLowerCase(), u]));

const VULGAR: Record<string, number> = {
  "½": 1 / 2, "⅓": 1 / 3, "⅔": 2 / 3, "¼": 1 / 4, "¾": 3 / 4,
  "⅛": 1 / 8, "⅜": 3 / 8, "⅝": 5 / 8, "⅞": 7 / 8,
};
const V = "[½⅓⅔¼¾⅛⅜⅝⅞]";
const ONE_QTY = `(?:\\d+\\s+\\d+\\s*\\/\\s*\\d+|\\d+\\s*${V}|\\d+\\s*\\/\\s*\\d+|${V}|\\d+(?:[.,]\\d+)?)`;
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const UNIT_RE = UNIT_WORDS.map(([w]) => escapeRe(w)).join("|");

// An amount: a number, fraction or range, maybe followed by a unit.
// Not part of a word or a longer number, and not a percent or a temperature.
const MENTION_RE = new RegExp(
  `(?<![\\p{L}\\d.,/])(${ONE_QTY})(?:\\s*(?:-|–|to|עד)\\s*(${ONE_QTY}))?(?!\\s*[%°\\d])(?:\\s*(${UNIT_RE})(?![\\p{L}]))?`,
  "giu"
);

// Words that may stand next to an amount in brackets, like "(about 2 tsp)" or "(כ-2 כפיות)".
const FILLER_RE = /^(?:about|approx\.?|approximately|roughly|~|≈|כ-|כ־|כ|בערך|\s)*$/iu;

function parseQty(raw: string): number {
  const s = raw.trim();
  let m = s.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (m) return Number(m[1]) + Number(m[2]) / Number(m[3]);
  m = s.match(new RegExp(`^(\\d+)\\s*(${V})$`, "u"));
  if (m) return Number(m[1]) + VULGAR[m[2]];
  m = s.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (m) return Number(m[2]) === 0 ? NaN : Number(m[1]) / Number(m[2]);
  if (VULGAR[s] !== undefined) return VULGAR[s];
  return Number(s.replace(",", "."));
}

type Mention = {
  start: number;
  end: number;
  text: string;
  value: number;
  value2: number | null; // the top of a range, like the 3 in "2-3"
  unit: Unit | null;
};

function findMentions(line: string): Mention[] {
  const out: Mention[] = [];
  for (const m of line.matchAll(MENTION_RE)) {
    const value = parseQty(m[1]);
    if (!Number.isFinite(value)) continue;
    const value2 = m[2] ? parseQty(m[2]) : null;
    const unit = m[3] ? UNIT_LOOKUP.get(m[3].toLowerCase()) ?? null : null;
    out.push({
      start: m.index!,
      end: m.index! + m[0].length,
      text: m[0],
      value,
      value2: value2 !== null && Number.isFinite(value2) ? value2 : null,
      unit,
    });
  }
  return out;
}

// Grams in one cup, for turning a weighed ingredient into cups and spoons.
// Longer keys first, so "brown sugar" is found before "sugar".
const GRAMS_PER_CUP: [RegExp, number][] = [
  [/brown sugar|סוכר חום/iu, 200],
  [/powdered sugar|icing sugar|confectioners|אבקת סוכר/iu, 120],
  [/baking powder|אבקת אפייה|אבקת אפיה/iu, 192],
  [/baking soda|bicarbonate|סודה לשתייה|סודה לשתיה/iu, 230],
  [/chocolate chips|שוקולד צ'יפס|שוקולד צ׳יפס|שבבי שוקולד/iu, 170],
  [/sour cream|שמנת חמוצה/iu, 240],
  [/(?:grated|shredded) cheese|cheese,? (?:grated|shredded)|גבינה צהובה מגוררת|גבינה מגוררת/iu, 100],
  [/bread ?crumbs|פירורי לחם/iu, 110],
  [/flour|קמח/iu, 125],
  [/cocoa|קקאו/iu, 100],
  [/sugar|סוכר/iu, 200],
  [/butter|חמאה/iu, 227],
  [/yogh?urt|יוגורט/iu, 245],
  [/semolina|סולת/iu, 170],
  [/\boats\b|שיבולת שועל/iu, 90],
  [/\brice\b|אורז/iu, 185],
  [/corn|תירס/iu, 165],
  [/honey|דבש/iu, 340],
  [/coconut|קוקוס/iu, 85],
  [/raisins|צימוקים/iu, 150],
  [/walnuts|אגוזי מלך/iu, 120],
  [/salt|מלח/iu, 292],
];

function gramsPerCup(line: string): number | null {
  for (const [re, g] of GRAMS_PER_CUP) if (re.test(line)) return g;
  return null;
}

// ---- Formatting ----

function trimNum(n: number, decimals: number): string {
  return String(Number(n.toFixed(decimals)));
}

// The nearest kitchen fraction, like "1 1/2" or "3/4".
function fraction(v: number, denoms: number[]): string {
  if (v >= 10) return String(Math.round(v));
  let best = { whole: Math.round(v), num: 0, den: 1, err: Math.abs(v - Math.round(v)) };
  const whole = Math.floor(v);
  const rest = v - whole;
  for (const den of denoms) {
    for (let num = 1; num < den; num++) {
      const err = Math.abs(rest - num / den);
      if (err < best.err - 1e-9) best = { whole, num, den, err };
    }
  }
  if (best.whole === 0 && best.num === 0) {
    // Never show a real amount as zero.
    const den = Math.max(...denoms);
    return `1/${den}`;
  }
  if (best.num === 0) return String(best.whole);
  return best.whole > 0 ? `${best.whole} ${best.num}/${best.den}` : `${best.num}/${best.den}`;
}

const LABELS: Record<Unit, { en: [string, string]; he: [string, string] }> = {
  g: { en: ["g", "g"], he: ["גרם", "גרם"] },
  kg: { en: ["kg", "kg"], he: ['ק"ג', 'ק"ג'] },
  ml: { en: ["ml", "ml"], he: ['מ"ל', 'מ"ל'] },
  l: { en: ["l", "l"], he: ["ליטר", "ליטר"] },
  tsp: { en: ["tsp", "tsp"], he: ["כפית", "כפיות"] },
  tbsp: { en: ["tbsp", "tbsp"], he: ["כף", "כפות"] },
  cup: { en: ["cup", "cups"], he: ["כוס", "כוסות"] },
  oz: { en: ["oz", "oz"], he: ["אונקיה", "אונקיות"] },
  lb: { en: ["lb", "lb"], he: ["ליברה", "ליברות"] },
  floz: { en: ["fl oz", "fl oz"], he: ["אונקיית נוזל", "אונקיות נוזל"] },
};

function formatValue(v: number, unit: Unit | null): string {
  switch (unit) {
    case "g":
    case "ml":
      return v < 10 ? trimNum(v, 1) : String(Math.round(v));
    case "kg":
    case "l":
      return trimNum(v, 2);
    case "oz":
    case "lb":
    case "floz":
      return trimNum(v, 1);
    case "tsp":
      return fraction(v, [2, 4, 8]);
    case "tbsp":
      return fraction(v, [2]);
    case "cup":
      return fraction(v, [2, 3, 4]);
    default:
      // Plain counts, like eggs.
      return fraction(v, [2, 3, 4]);
  }
}

// Move to a bigger or smaller metric unit when that reads better.
function tidyMetric(v: number, unit: Unit): [number, Unit] {
  if (unit === "g" && v >= 1000) return [v / 1000, "kg"];
  if (unit === "kg" && v < 1) return [v * 1000, "g"];
  if (unit === "ml" && v >= 1000) return [v / 1000, "l"];
  if (unit === "l" && v < 1) return [v * 1000, "ml"];
  return [v, unit];
}

// The cup or spoon that reads best for a volume in ml.
function bestUsVolume(ml: number): [number, Unit] {
  if (ml >= 60) return [ml / 240, "cup"];
  if (ml >= 15) return [ml / 15, "tbsp"];
  return [ml / 5, "tsp"];
}

// Where one amount ends up: its value (and range top) and unit, for the picked system.
function convert(
  m: Mention,
  factor: number,
  system: UnitSystem,
  line: string
): { value: number; value2: number | null; unit: Unit | null } {
  const v = m.value * factor;
  const v2 = m.value2 !== null ? m.value2 * factor : null;
  const u = m.unit;
  if (!u) return { value: v, value2: v2, unit: null };

  const to = (f: (x: number) => [number, Unit]) => {
    const [a, unit] = f(v);
    // Keep a range in the same unit as its start.
    const b = v2 !== null && v !== 0 ? (v2 * a) / v : null;
    return { value: a, value2: b, unit };
  };

  if (system === "original") {
    return { value: v, value2: v2, unit: u };
  }

  if (system === "metric") {
    if (MASS[u] !== undefined) return to((x) => tidyMetric(x * MASS[u]!, "g"));
    if (u === "tsp" || u === "tbsp") return { value: v, value2: v2, unit: u };
    return to((x) => tidyMetric(x * VOLUME[u]!, "ml"));
  }

  // Cups and spoons.
  if (u === "oz" || u === "lb") return { value: v, value2: v2, unit: u };
  if (VOLUME[u] !== undefined) {
    const ml = v * VOLUME[u]!;
    const [, unit] = bestUsVolume(ml);
    return to((x) => [(x * VOLUME[u]!) / VOLUME[unit]!, unit]);
  }
  const perCup = gramsPerCup(line);
  if (perCup) {
    const ml = ((v * MASS[u]!) / perCup) * 240;
    const [, unit] = bestUsVolume(ml);
    return to((x) => [((x * MASS[u]!) / perCup) * 240 / VOLUME[unit]!, unit]);
  }
  // No known weight per cup: keep it weighed.
  return to((x) => tidyMetric(x * MASS[u]!, "g"));
}

function render(
  m: Mention,
  factor: number,
  system: UnitSystem,
  line: string,
  he: boolean
): string {
  const c = convert(m, factor, system, line);
  if (factor === 1 && c.unit === m.unit) return m.text;
  let amount = formatValue(c.value, c.unit);
  if (c.value2 !== null) amount += `-${formatValue(c.value2, c.unit)}`;
  if (!c.unit) return amount;
  const top = c.value2 ?? c.value;
  const label = LABELS[c.unit][he ? "he" : "en"][top > 1 ? 1 : 0];
  return `${amount} ${label}`;
}

function systemOf(u: Unit | null): "metric" | "us" | null {
  if (!u) return null;
  if (METRIC_UNITS.has(u)) return "metric";
  if (US_UNITS.has(u)) return "us";
  return null;
}

/**
 * One ingredient line with its amounts multiplied by `factor` and shown in `system`.
 * When a line gives the same amount twice, like "2 cups (250g) flour", the
 * picked system keeps the matching one and drops the other.
 */
export function scaleLine(line: string, factor: number, system: UnitSystem): string {
  if (factor === 1 && system === "original") return line;
  const mentions = findMentions(line);
  if (mentions.length === 0) return line;
  const he = /[֐-׿]/.test(line);

  let out = "";
  let pos = 0;
  for (let i = 0; i < mentions.length; i++) {
    const m = mentions[i];
    out += line.slice(pos, m.start);
    pos = m.end;

    // Is the next amount the same thing again, in brackets right after this one?
    const alt = mentions[i + 1];
    if (m.unit && alt?.unit && system !== "original") {
      // "2 cups (250g) flour", or "8 g baking powder (about 2 tsp)".
      const between = line.slice(m.end, alt.start);
      const openMatch = between.match(/^([^()\d]*?)\s*\(([^()]*)$/);
      const closeMatch = line.slice(alt.end).match(/^([^()]*?)\)/);
      if (
        openMatch &&
        closeMatch &&
        FILLER_RE.test(openMatch[2]) &&
        FILLER_RE.test(closeMatch[1])
      ) {
        const pick = systemOf(m.unit) === system || systemOf(alt.unit) !== system ? m : alt;
        out += render(pick, factor, system, line, he) + openMatch[1];
        pos = alt.end + closeMatch[0].length;
        i++;
        continue;
      }
    }
    out += render(m, factor, system, line, he);
  }
  return out + line.slice(pos);
}
