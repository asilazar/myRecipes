// A shopping list made from a recipe's free-text ingredient lines: one row per
// thing to buy, sorted into the parts of a supermarket. Works on English and Hebrew lines.
// This file has no server-only imports, so client components can use it too.

import { headingOf } from "./recipes";

export type ShopSection = "produce" | "meat" | "dairy" | "pantry" | "other";
export const SHOP_SECTIONS: ShopSection[] = ["produce", "meat", "dairy", "pantry", "other"];

export type ShopItem = { text: string; optional: boolean };
export type ShopGroup = { section: ShopSection; items: ShopItem[] };

// English words match at word starts, with an optional plural ending.
// Hebrew words match anywhere, since Hebrew joins little words to the front ("ובצל", "הגזר").
type Rule = { he: string[]; en: string[] };

// Checked first, because these words would otherwise land in the wrong section
// ("olive oil" is not an olive, "ground cumin" is not ground meat).
const PANTRY_FIRST: Rule = {
  he: [
    "שמן", "אבקת", "אבקה", "פלפל שחור", "פלפל לבן", "פלפל גרוס", "ציר", "חלב קוקוס", "שמנת קוקוס",
    "רוטב", "תמצית", "שימורים", "רסק", "שומשום",
  ],
  en: [
    "oil", "powder", "black pepper", "white pepper", "stock", "broth", "coconut milk",
    "coconut cream", "sauce", "extract", "canned", "paste", "flakes", "sesame",
  ],
};

// Checked after meat, so "ground beef" is still meat but "ground cumin" is a spice.
const PANTRY_AFTER_MEAT: Rule = {
  he: ["טחון", "טחונה", "מיובש", "מיובשים", "יבש", "יבשים", "קפוא", "קפואים"],
  en: ["ground", "dried", "frozen"],
};

const MEAT: Rule = {
  he: [
    "עוף", "כרעיים", "שוקיים", "כנפיים", "פרגית", "חזה", "כבד", "בשר", "בקר", "הודו", "כבש",
    "טלה", "נקניק", "קציצות", "שניצל", "דג", "סלמון", "טונה", "אמנון", "דניס", "לברק", "שרימפס",
  ],
  en: [
    "chicken", "beef", "meat", "liver", "turkey", "lamb", "sausage", "thigh", "drumstick", "wing",
    "breast", "mince", "steak", "fish", "salmon", "tuna", "cod", "shrimp", "prawn",
  ],
};

const DAIRY: Rule = {
  he: [
    "ביצה", "ביצים", "חלמון", "חלבון", "חלב", "גבינה", "גבינת", "יוגורט", "שמנת", "חמאה",
    "לבנה", "קוטג", "מוצרלה", "פרמזן", "ריקוטה", "פטה", "בולגרית", "צפתית",
  ],
  en: [
    "egg", "yolk", "milk", "cheese", "yogurt", "yoghurt", "cream", "butter", "labneh",
    "cottage", "mozzarella", "parmesan", "ricotta", "feta",
  ],
};

const PRODUCE: Rule = {
  he: [
    "ברוקולי", "כרובית", "כרוב", "בצל", "בצלצל", "כרישה", "שום", "גזר", "תפוח", "תפו\"א", "תפו״א",
    "בטטה", "דלעת", "קישוא", "חציל", "עגבני", "מלפפון", "פלפל", "גמבה", "לימון", "ליים", "תפוז",
    "בננ", "אגס", "מנגו", "ענב", "תות", "רימון", "אבוקדו", "סלרי", "פטרוזיליה", "כוסברה", "שמיר",
    "נענע", "בזיליקום", "רוזמרין", "מנגולד", "תרד", "חסה", "עלי", "לפת", "קולורבי", "שורש",
    "סלק", "צנון", "ג'ינג'ר", "ג׳ינג׳ר", "פטריות", "פטרייה", "תירס", "שעועית ירוקה", "עשבי",
  ],
  en: [
    "broccoli", "cauliflower", "cabbage", "onion", "shallot", "leek", "scallion", "garlic",
    "carrot", "potato", "sweet potato", "pumpkin", "squash", "zucchini", "courgette", "eggplant",
    "aubergine", "tomato", "cucumber", "bell pepper", "red pepper", "green pepper", "lemon", "lime",
    "orange", "banana", "apple", "pear", "mango", "grape", "strawberr", "pomegranate", "avocado",
    "celery", "parsley", "cilantro", "coriander", "dill", "mint", "basil", "rosemary",
    "chard", "spinach", "lettuce", "turnip", "kohlrabi", "beet", "radish", "ginger", "mushroom",
    "corn", "green bean", "herb",
  ],
};

const PANTRY: Rule = {
  he: [
    "מלח", "פלפל", "כמון", "כורכום", "פפריקה", "קינמון", "אורגנו", "טימין", "זעתר", "הל טחון",
    "תבלין", "בהרט", "סודה לשתייה", "שמרים", "קמח", "סוכר", "דבש", "סילאן", "סויה", "חרדל",
    "חומץ", "טחינה", "אורז", "עדשים", "פסטה", "ספגטי", "קוסקוס", "בורגול", "קינואה", "פתיתים",
    "שיבולת שועל", "אגוז", "שקד", "צימוק", "תמר", "וניל", "שוקולד", "קקאו", "רסק", "חומוס",
    "גרגרי", "שעועית", "פירורי לחם", "פנקו", "יין", "קורנפלור", "עמילן", "שומשום",
  ],
  en: [
    "salt", "pepper", "cumin", "turmeric", "paprika", "cinnamon", "oregano", "thyme", "za'atar",
    "cardamom", "nutmeg", "spice", "baking soda", "yeast", "flour", "sugar", "honey", "silan", "date syrup",
    "soy", "mustard", "vinegar", "tahini", "rice", "lentil", "pasta", "spaghetti", "couscous",
    "bulgur", "quinoa", "oat", "nut", "almond", "raisin", "date", "vanilla", "chocolate", "cocoa",
    "paste", "chickpea", "bean", "breadcrumb", "panko", "wine", "cornstarch", "starch", "sesame",
  ],
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function ruleMatcher(rule: Rule): (s: string) => boolean {
  const en = new RegExp(`\\b(?:${rule.en.map(escapeRe).join("|")})(?:s|es|ies)?\\b`, "i");
  return (s) => rule.he.some((w) => s.includes(w)) || en.test(s);
}

const isPantryFirst = ruleMatcher(PANTRY_FIRST);
const isMeat = ruleMatcher(MEAT);
const isPantryAfterMeat = ruleMatcher(PANTRY_AFTER_MEAT);
const isDairy = ruleMatcher(DAIRY);
const isProduce = ruleMatcher(PRODUCE);
const isPantry = ruleMatcher(PANTRY);

export function sectionOf(name: string): ShopSection {
  const s = name.toLowerCase();
  // "פלפל" or "pepper" on its own means black pepper.
  if (/^(?:פלפל|pepper)$/.test(s.trim())) return "pantry";
  if (isPantryFirst(s)) return "pantry";
  if (isMeat(s)) return "meat";
  if (isPantryAfterMeat(s)) return "pantry";
  if (isDairy(s)) return "dairy";
  if (isProduce(s)) return "produce";
  if (isPantry(s)) return "pantry";
  return "other";
}

const OPTIONAL_RE = /\((?:לא חובה|אופציונלי|optional)\)|\b(?:optional)\b|לא חובה/i;

// Words that open a note on how to prepare or use an ingredient, after a comma.
const PREP_RE = new RegExp(
  "^(?:" +
    [
      "קצו", "קלו", "פרו", "חתו", "מגור", "כתו", "שטו", "מסונ", "מעו", "חצו", "מקול", "מומס",
      "רכ", "קר", "קרה", "בקוביות", "בפרוסות", "בחתיכות", "בפלחים", "ברבעים", "בחצאי", "בטבעות",
      "שלמ", "דק", "גס", "ועוד", "או כמה", "לפי", "חובה", "בערך", "כ-", "מנופ", "מגולענ",
      "chopped", "peeled", "sliced", "diced", "grated", "crushed", "minced", "rinsed", "drained",
      "halved", "quartered", "cubed", "cut", "mashed", "melted", "softened", "sifted", "whole",
      "to taste", "plus", "for", "to serve", "or as", "in ", "a must", "finely", "thinly",
      "coarsely", "roughly", "at room", "about", "pitted", "beaten", "divided",
    ].map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") +
    ")",
  "i"
);
// A Hebrew word that starts with ל ("for"), as in "לטיגון" or "לכבד ולסיום".
const FOR_RE = /^ל(?!ימון|יים|בן|בנה|פת)[\u05D0-\u05EA]{2,}/;

// "2 onions (300 g), chopped" → "2 onions (300 g)", but "dill, parsley or coriander,
// chopped" keeps the herbs. Lines with a colon keep their commas, since there the
// comma separates things to buy ("1 tsp each: cumin, paprika").
function withoutPrepNote(line: string): string {
  if (line.includes(":")) return line.trim();
  const parts = line.split(",");
  const kept = [parts[0]];
  for (const part of parts.slice(1)) {
    const p = part.trim();
    if (PREP_RE.test(p) || FOR_RE.test(p)) break;
    kept.push(part);
  }
  return kept.join(",").trim();
}

const QTY = "(?:\\d+(?:[.,]\\d+)?(?:\\s*\\/\\s*\\d+)?\\s*[½⅓⅔¼¾⅛]?|[½⅓⅔¼¾⅛])";
const UNIT_WORDS = [
  "tablespoons", "tablespoon", "tbsp", "teaspoons", "teaspoon", "tsp", "cups", "cup", "kg", "g",
  "grams", "gram", "ml", "litres", "liters", "litre", "liter", "l", "oz", "lb", "lbs", "pinch of",
  "pinch", "handful of", "handful", "a little", "some",
  "כוסות", "כוס", "כפיות", "כפית", "כפות", "כף", 'ק"ג', "ק״ג", "קילו", "גרם", 'מ"ל', "מ״ל",
  "ליטרים", "ליטר", "קורט", "חופן", "קצת", "מעט",
].sort((a, b) => b.length - a.length);
const LEAD_RE = new RegExp(
  `^(?:about|approx\\.?|כ-|כ־|כ)?\\s*(?:${QTY}(?:\\s*(?:-|–|to|עד)\\s*${QTY})?)?\\s*(?:(?:${UNIT_WORDS.map(escapeRe).join("|")})(?![\\p{L}]))?\\s*`,
  "iu"
);

// The thing itself, without its amount or notes in brackets, for spotting the same thing twice.
function keyOf(text: string): string {
  return text
    .replace(LEAD_RE, "")
    .replace(/\([^)]*\)/g, "")
    .replace(OPTIONAL_RE, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function amountOf(text: string): string {
  const m = text.match(LEAD_RE);
  return m ? m[0].trim() : "";
}

// Water comes from the tap.
const WATER_RE = /^(?:מים|מי ברז)(?:[\s,]|$)|\bwater\b/i;

/** Lines should already be scaled. Headings ("# Sauce") are left out. */
export function shoppingList(lines: string[]): ShopGroup[] {
  type Row = { key: string; texts: string[]; optional: boolean; section: ShopSection };
  const rows: Row[] = [];
  const byKey = new Map<string, Row>();

  for (const raw of lines) {
    if (headingOf(raw) !== null) continue;
    const text = withoutPrepNote(raw);
    if (!/\p{L}/u.test(text)) continue;
    const key = keyOf(text) || text.toLowerCase();
    if (WATER_RE.test(key)) continue;
    const optional = OPTIONAL_RE.test(raw);
    const found = byKey.get(key);
    if (found) {
      found.texts.push(text);
      found.optional = found.optional && optional;
      continue;
    }
    const row: Row = { key, texts: [text], optional, section: sectionOf(key) };
    rows.push(row);
    byKey.set(key, row);
  }

  const groups = new Map<ShopSection, ShopItem[]>();
  for (const r of rows) {
    let text = r.texts[0];
    if (r.texts.length > 1) {
      // The same thing in two places in the recipe: one row, with both amounts.
      const amounts = r.texts.map(amountOf).filter(Boolean);
      const name = r.texts[0].replace(LEAD_RE, "").trim() || r.texts[0];
      text = amounts.length > 0 ? `${name} (${amounts.join(" + ")})` : name;
    }
    const list = groups.get(r.section) ?? [];
    list.push({ text, optional: r.optional });
    groups.set(r.section, list);
  }
  return SHOP_SECTIONS.filter((s) => groups.has(s)).map((s) => ({ section: s, items: groups.get(s)! }));
}
