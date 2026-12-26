// Interface text in Hebrew and English. Hebrew is the default language.
// This file has no server-only imports, so client components can use it too.

export type Lang = "he" | "en";
export const LANGS: Lang[] = ["he", "en"];
export const DEFAULT_LANG: Lang = "he";
export const LANG_COOKIE = "lang";

export function isLang(v: unknown): v is Lang {
  return v === "he" || v === "en";
}

export function dirOf(lang: Lang): "rtl" | "ltr" {
  return lang === "he" ? "rtl" : "ltr";
}

const en = {
  appDescription: "My personal recipe collection",
  navRecipes: "Recipes",
  navFavorites: "Favorites",
  navIngredients: "Ingredients",
  navSettings: "Settings",
  navNew: "+ New",
  navNewShort: "New",
  signIn: "Sign in with Google",
  signInShort: "Sign in",
  signOut: "Sign out",
  addedBy: (name: string) => `Added by ${name}`,
  byName: (name: string) => `by ${name}`,
  signInToAdd: "Sign in to add a recipe",
  signInToAddHelp: "Anyone can read the recipes. To add one, sign in with your Google account, and the recipe will show that you added it.",
  onlyOwnerCanEdit: "Only the person who added this recipe can change it.",
  signInToEdit: "Sign in to change this recipe",
  signInError: "Signing in didn't work. Please try again.",
  onlyAdminCanEditPrices: "Only the site's owner can change ingredient prices and cost settings.",
  legalPrivacy: "Privacy policy",
  legalTerms: "Terms of use",
  legalAccessibility: "Accessibility statement",
  legalUpdated: "Last updated:",
  legalNavLabel: "Legal pages",
  skipToContent: "Skip to main content",
  signInLegalBefore: "By signing in, you accept the ",
  signInLegalTerms: "terms of use",
  signInLegalAnd: " and the ",
  signInLegalPrivacy: "privacy policy",
  allTags: "All",
  recipeCount: (n: number) => (n === 1 ? "1 recipe" : `${n} recipes`),
  sortBy: "Sort",
  sortNewest: "Newest",
  sortAz: "A to Z",
  sortQuickest: "Quickest",
  sortCheapest: "Cheapest per serving",
  allCategories: "All",
  moreTags: "More tags",
  clearFilters: "Clear filters",
  category: "Category",
  noCategory: "No category",

  searchPlaceholder: "Search by title, ingredients, instructions…",
  search: "Search",
  errorLoadingRecipes: "Error loading recipes:",
  noRecipesMatch: "No recipes match that filter.",
  noRecipesYet: "No recipes yet.",
  addFirstRecipe: "Add your first recipe",
  noPhoto: "No photo",
  favorite: "Favorite",
  serves: (n: number) => `Serves ${n}`,

  removeFromFavorites: "Remove from favorites",
  addToFavorites: "Add to favorites",
  favoriteOn: "★ Favorite",
  favoriteOff: "☆ Favorite",
  madeIt: "I made this",
  madeItOn: (date: string) => `Made it · ${date}`,
  madeItShort: "Made it",
  markMade: "Mark as made",
  unmarkMade: "Remove the made mark",
  edit: "Edit",
  delete: "Delete",
  costBreakdown: "Cost breakdown",
  ingredient: "Ingredient",
  qty: "Qty",
  unitPrice: "Unit price",
  lineTotal: "Line total",
  deleted: "(deleted)",
  ingredients: "Ingredients",
  myTime: "My time",
  myTimeDetail: (minutes: number, rate: string) => `(${minutes} min @ ${rate}/h)`,
  total: "Total",
  perServing: "Per serving",
  instructions: "Instructions",
  recipeNotes: "Notes and tips",

  newRecipe: "New recipe",
  editRecipe: "Edit recipe",
  createRecipe: "Create recipe",
  saveChanges: "Save changes",
  title: "Title",
  titlePlaceholder: "e.g. Shakshuka",
  servings: "Servings",
  cookTime: "Cook time (minutes)",
  tags: "Tags (comma-separated)",
  tagsPlaceholder: "breakfast, vegetarian, quick",
  ingredientsFreeText: "Ingredients (free text)",
  ingredientsPlaceholder: "2 eggs\n1 onion, diced\n...",
  costedIngredients: "Costed ingredients (for price calculation)",
  instructionsPlaceholder: "Step 1...",
  notesLabel: "Notes and tips",
  recipeNotesPlaceholder: "Tips, variations, make-ahead notes...",
  sectionsHint: "Start a line with # to make it a heading, like # Sauce.",
  photo: "Photo",
  photoReplaceNote: "Uploading a new photo will replace the existing one.",
  photoPreparing: "Preparing the photo…",
  markFavorite: "Mark as favorite",
  editingLanguageNote: "You're editing the English text. To edit the Hebrew text, switch the language to Hebrew in Settings.",

  noIngredientsForCosting: "You don't have any ingredients yet.",
  addOne: "Add one",
  toStartCosting: "to start costing this recipe.",
  noCostedRows: "No costed ingredients. Click + Add to include one.",
  notes: "Notes",
  optional: "optional",
  remove: "Remove",
  addIngredient: "+ Add ingredient",

  ingredientsTitle: "Ingredients",
  newIngredientButton: "+ New ingredient",
  noIngredientsYet: "No ingredients yet. Add your first one to start costing recipes.",
  name: "Name",
  nameColumn: "Name",
  nameHe: "Hebrew name",
  nameHePlaceholder: "e.g. קמח",
  unit: "Unit",
  pricePerUnit: "Price / unit",
  pricePerUnitWithSymbol: (s: string) => `Price per unit (${s})`,
  namePlaceholder: "e.g. Flour",
  notesPlaceholder: "Brand, source, bulk pricing details…",
  newIngredient: "New ingredient",
  editIngredient: "Edit ingredient",
  createIngredient: "Create ingredient",

  settingsTitle: "Settings",
  currency: "Currency",
  hourlyRate: (s: string) => `My hourly rate (${s} per hour)`,
  hourlyRateHelp: "Used to compute labor cost: cook time × hourly rate.",
  saveSettings: "Save settings",
  language: "Language",
  languageHelp: "Changes the language right away, on this device.",

  minutes: "min",
  hours: "h",

  servingsLabel: "Servings",
  amountLabel: "Amount",
  fewer: "Fewer",
  more: "More",
  reset: "Reset",
  unitsLabel: "Units",
  unitOriginal: "As written",
  unitMetric: "Grams & ml",
  unitUs: "Cups & spoons",
  cupsApprox: "Cups for weighed ingredients are approximate.",
  stepsNotScaled: "Amounts in the steps stay as written.",
  unitsHelp: "How ingredient amounts show on recipe pages. You can also change it on each recipe.",
  priceTotal: "Total",
  priceIngredients: "Ingredients",

  print: "Print",
  printRecipe: "Print the recipe on one page, with a shopping list",
  printPreview: "Print preview",
  printNow: "Print",
  printBack: "Back to the recipe",
  printFitsHint: "The recipe and the shopping list fit on one A4 page.",
  shoppingList: "Shopping list",
  shoppingCut: "Cut along the line and take it to the store",
  shopSection: (s: string): string =>
    s === "produce" ? "Fruit & vegetables"
    : s === "meat" ? "Meat, chicken & fish"
    : s === "dairy" ? "Dairy & eggs"
    : s === "pantry" ? "Pantry & spices"
    : "Other",
  startCooking: "Start cooking",
  cookClose: "Close cooking mode",
  cookStepOf: (n: number, total: number) => `Step ${n} of ${total}`,
  cookGetReady: "Get ready",
  cookGetReadyHelp: "Tick off each ingredient as you set it out.",
  cookBegin: "Start step 1",
  cookBack: "Back",
  cookNext: "Next",
  cookFinish: "Finish",
  cookDone: "All done. Enjoy!",
  cookDoneHelp: "Running timers keep going until you close them.",
  cookBackToRecipe: "Back to the recipe",
  cookStartOver: "Start over",
  cookShowIngredients: "Ingredients",
  cookCloseList: "Close",
  cookTimer: "Timer",
  cookStartTimer: (len: string) => `Start ${len} timer`,
  cookRangeHint: (max: string) => `Check now; the recipe allows up to ${max}.`,
  cookAddTimer: "Add a timer",
  cookStart: "Start",
  cookPause: "Pause",
  cookResume: "Resume",
  cookCancel: "Cancel timer",
  cookPlusMinute: "+1 min",
  cookTimeUp: "Time's up",
  cookStopAlarm: "Stop",
  cookStepShort: (n: number) => `Step ${n}`,
  cookScreenOn: "Your screen stays on while you cook.",
  screenOn: "Screen on",
  screenOnHelp: "Keep the phone's screen from turning off while this recipe is open",
  screenOnActive: "The screen won't turn off while this page is open.",
  screenOnUnsupported: "This browser can't keep the screen on. Chrome, Samsung Internet and Safari can.",
  screenOnFailed: "The browser didn't let the screen stay on. Battery saver can block it.",
  cookKeepOpen: "Keep this page open so the timers can ring.",
  cookNoSteps: "This recipe has no steps yet.",
  cookMinutes: (n: number) => (n === 1 ? "1 minute" : `${n} minutes`),
  cookLen: (seconds: number) => {
    if (seconds < 60) return `${seconds} sec`;
    const h = Math.floor(seconds / 3600);
    const m = Math.round((seconds % 3600) / 60);
    if (h === 0) return `${m} min`;
    return m === 0 ? `${h} h` : `${h} h ${m} min`;
  },

  autoPricesTitle: "Automatic price updates (Shufersal, every Sunday)",
  autoPricesNever: "No update has run yet.",
  autoPricesRunning: "An update is running now.",
  autoPricesLastRun: (when: string, updated: number, same: number) =>
    `Last update ${when}: ${updated} prices changed, ${same} stayed the same.`,
  autoPricesFailed: (when: string, err: string) => `The update on ${when} failed: ${err}`,
  autoPricesSkipped: (n: number) => `${n} left as they were`,
  skipReason: (r: string) =>
    r === "big_change" ? "the price moved too much, so it waits for you"
    : r === "not_in_file" ? "the store didn't list this product"
    : r === "bad_price" ? "the store's price looked wrong"
    : r,
  applyBigChanges: "Also apply big changes",
  refreshPricesNow: "Update prices now",
  reviewFollowedProducts: "Choose which store product each ingredient follows",
  followedProductsTitle: "Store products for price updates",
  followedProductsHelp:
    "Each ingredient can follow one Shufersal product. Units per product is how many of the ingredient's units one product holds, for example 0.5 for a 500 g pack of an ingredient priced per kg. Leave the code empty to keep the price you set by hand.",
  storeProduct: "Store product",
  productCode: "Product code",
  unitsPerProduct: "Units per product",
  followOn: "Update",
  noProductYet: "Not linked, price stays as set",
  save: "Save",
};

export type Dict = typeof en;

const he: Dict = {
  appDescription: "אוסף המתכונים שלי",
  navRecipes: "מתכונים",
  navFavorites: "מועדפים",
  navIngredients: "מצרכים",
  navSettings: "הגדרות",
  navNew: "+ חדש",
  navNewShort: "חדש",
  signIn: "התחברות עם Google",
  signInShort: "התחברות",
  signOut: "התנתקות",
  addedBy: (name: string) => `נוסף על ידי ${name}`,
  byName: (name: string) => `מאת ${name}`,
  signInToAdd: "כדי להוסיף מתכון צריך להתחבר",
  signInToAddHelp: "כל אחד יכול לקרוא את המתכונים. כדי להוסיף מתכון, מתחברים עם חשבון Google, ועל המתכון יופיע מי הוסיף אותו.",
  onlyOwnerCanEdit: "רק מי שהוסיף את המתכון יכול לשנות אותו.",
  signInToEdit: "התחברות כדי לשנות את המתכון",
  signInError: "ההתחברות לא הצליחה. אפשר לנסות שוב.",
  onlyAdminCanEditPrices: "רק בעל האתר יכול לשנות מחירי מצרכים והגדרות עלות.",
  legalPrivacy: "מדיניות פרטיות",
  legalTerms: "תנאי שימוש",
  legalAccessibility: "הצהרת נגישות",
  legalUpdated: "עודכן לאחרונה:",
  legalNavLabel: "דפים משפטיים",
  skipToContent: "דילוג לתוכן הראשי",
  signInLegalBefore: "בהתחברות אתם מסכימים ל",
  signInLegalTerms: "תנאי השימוש",
  signInLegalAnd: " ול",
  signInLegalPrivacy: "מדיניות הפרטיות",
  allTags: "הכול",
  recipeCount: (n: number) => (n === 1 ? "מתכון אחד" : `${n} מתכונים`),
  sortBy: "מיון",
  sortNewest: "החדשים ביותר",
  sortAz: "א עד ת",
  sortQuickest: "הכי מהיר להכנה",
  sortCheapest: "הכי זול למנה",
  allCategories: "הכול",
  moreTags: "עוד תגיות",
  clearFilters: "ניקוי הסינון",
  category: "קטגוריה",
  noCategory: "בלי קטגוריה",

  searchPlaceholder: "חיפוש לפי שם, מצרכים או אופן הכנה…",
  search: "חיפוש",
  errorLoadingRecipes: "שגיאה בטעינת המתכונים:",
  noRecipesMatch: "אין מתכונים שמתאימים לסינון.",
  noRecipesYet: "עדיין אין מתכונים.",
  addFirstRecipe: "הוספת המתכון הראשון",
  noPhoto: "אין תמונה",
  favorite: "מועדף",
  serves: (n: number) => `${n} מנות`,

  removeFromFavorites: "הסרה מהמועדפים",
  addToFavorites: "הוספה למועדפים",
  favoriteOn: "★ מועדף",
  favoriteOff: "☆ מועדף",
  madeIt: "הכנתי את זה",
  madeItOn: (date: string) => `הכנתי · ${date}`,
  madeItShort: "הכנתי",
  markMade: "סימון שהכנתי",
  unmarkMade: "הסרת הסימון שהכנתי",
  edit: "עריכה",
  delete: "מחיקה",
  costBreakdown: "פירוט עלויות",
  ingredient: "מצרך",
  qty: "כמות",
  unitPrice: "מחיר ליחידה",
  lineTotal: "סה״כ לשורה",
  deleted: "(נמחק)",
  ingredients: "מצרכים",
  myTime: "הזמן שלי",
  myTimeDetail: (minutes: number, rate: string) => `(${minutes} דק׳ × ${rate} לשעה)`,
  total: "סה״כ",
  perServing: "למנה",
  instructions: "אופן ההכנה",
  recipeNotes: "הערות וטיפים",

  newRecipe: "מתכון חדש",
  editRecipe: "עריכת מתכון",
  createRecipe: "יצירת מתכון",
  saveChanges: "שמירת שינויים",
  title: "שם המתכון",
  titlePlaceholder: "למשל: שקשוקה",
  servings: "מספר מנות",
  cookTime: "זמן הכנה (בדקות)",
  tags: "תגיות (מופרדות בפסיק)",
  tagsPlaceholder: "ארוחת בוקר, צמחוני, מהיר",
  ingredientsFreeText: "מצרכים (טקסט חופשי)",
  ingredientsPlaceholder: "2 ביצים\nבצל אחד, קצוץ\n...",
  costedIngredients: "מצרכים לחישוב מחיר",
  instructionsPlaceholder: "שלב 1...",
  notesLabel: "הערות וטיפים",
  recipeNotesPlaceholder: "טיפים, וריאציות, הכנות מראש...",
  sectionsHint: "שורה שמתחילה ב-# היא כותרת, למשל # רוטב.",
  photo: "תמונה",
  photoReplaceNote: "העלאת תמונה חדשה תחליף את הקיימת.",
  photoPreparing: "מכין את התמונה…",
  markFavorite: "סימון כמועדף",
  editingLanguageNote: "כאן עורכים את הטקסט בעברית. כדי לערוך את הטקסט באנגלית, מחליפים את השפה לאנגלית בהגדרות.",

  noIngredientsForCosting: "עדיין אין לך מצרכים.",
  addOne: "אפשר להוסיף מצרך",
  toStartCosting: "כדי לחשב את עלות המתכון.",
  noCostedRows: "אין מצרכים לחישוב. אפשר להוסיף עם הכפתור למטה.",
  notes: "הערות",
  optional: "לא חובה",
  remove: "הסרה",
  addIngredient: "+ הוספת מצרך",

  ingredientsTitle: "מצרכים",
  newIngredientButton: "+ מצרך חדש",
  noIngredientsYet: "עדיין אין מצרכים. אפשר להוסיף את הראשון ולהתחיל לחשב עלויות.",
  name: "שם (באנגלית)",
  nameColumn: "שם",
  nameHe: "שם בעברית",
  nameHePlaceholder: "למשל: קמח",
  unit: "יחידה",
  pricePerUnit: "מחיר ליחידה",
  pricePerUnitWithSymbol: (s: string) => `מחיר ליחידה (${s})`,
  namePlaceholder: "e.g. Flour",
  notesPlaceholder: "מותג, מקור, מחיר בכמות גדולה…",
  newIngredient: "מצרך חדש",
  editIngredient: "עריכת מצרך",
  createIngredient: "יצירת מצרך",

  settingsTitle: "הגדרות",
  currency: "מטבע",
  hourlyRate: (s: string) => `התעריף השעתי שלי (${s} לשעה)`,
  hourlyRateHelp: "משמש לחישוב עלות העבודה: זמן הכנה × תעריף שעתי.",
  saveSettings: "שמירת הגדרות",
  language: "שפה",
  languageHelp: "השפה מתחלפת מיד, במכשיר הזה.",

  minutes: "דק׳",
  hours: "שע׳",

  servingsLabel: "מנות",
  amountLabel: "כמות",
  fewer: "פחות",
  more: "יותר",
  reset: "איפוס",
  unitsLabel: "יחידות",
  unitOriginal: "כמו במתכון",
  unitMetric: "גרם ומ״ל",
  unitUs: "כוסות וכפיות",
  cupsApprox: "הכמויות בכוסות למצרכים שנשקלו הן בקירוב.",
  stepsNotScaled: "הכמויות בשלבי ההכנה נשארות כמו במתכון.",
  unitsHelp: "איך כמויות המצרכים מוצגות בדפי המתכונים. אפשר לשנות גם בכל מתכון.",
  priceTotal: "סה״כ",
  priceIngredients: "מצרכים",

  print: "הדפסה",
  printRecipe: "הדפסת המתכון בעמוד אחד, עם רשימת קניות",
  printPreview: "תצוגת הדפסה",
  printNow: "להדפיס",
  printBack: "חזרה למתכון",
  printFitsHint: "המתכון ורשימת הקניות נכנסים בעמוד A4 אחד.",
  shoppingList: "רשימת קניות",
  shoppingCut: "אפשר לגזור לאורך הקו ולקחת לחנות",
  shopSection: (s: string): string =>
    s === "produce" ? "פירות וירקות"
    : s === "meat" ? "בשר, עוף ודגים"
    : s === "dairy" ? "מוצרי חלב וביצים"
    : s === "pantry" ? "מזווה ותבלינים"
    : "שונות",
  startCooking: "מתחילים לבשל",
  cookClose: "סגירת מצב בישול",
  cookStepOf: (n: number, total: number) => `שלב ${n} מתוך ${total}`,
  cookGetReady: "מתכוננים",
  cookGetReadyHelp: "מסמנים כל מצרך כשמוציאים אותו.",
  cookBegin: "לשלב 1",
  cookBack: "הקודם",
  cookNext: "הבא",
  cookFinish: "סיום",
  cookDone: "סיימנו. בתיאבון!",
  cookDoneHelp: "טיימרים שרצים ממשיכים עד שסוגרים אותם.",
  cookBackToRecipe: "חזרה למתכון",
  cookStartOver: "מההתחלה",
  cookShowIngredients: "מצרכים",
  cookCloseList: "סגירה",
  cookTimer: "טיימר",
  cookStartTimer: (len: string) => `טיימר של ${len}`,
  cookRangeHint: (max: string) => `כדאי לבדוק עכשיו; לפי המתכון אפשר עד ${max}.`,
  cookAddTimer: "הוספת טיימר",
  cookStart: "הפעלה",
  cookPause: "השהיה",
  cookResume: "המשך",
  cookCancel: "ביטול הטיימר",
  cookPlusMinute: "+דקה",
  cookTimeUp: "הזמן נגמר",
  cookStopAlarm: "עצירה",
  cookStepShort: (n: number) => `שלב ${n}`,
  cookScreenOn: "המסך נשאר דלוק בזמן הבישול.",
  screenOn: "מסך דלוק",
  screenOnHelp: "המסך של הטלפון לא ייכבה כל עוד המתכון פתוח",
  screenOnActive: "המסך לא ייכבה כל עוד הדף פתוח.",
  screenOnUnsupported: "הדפדפן הזה לא יכול להשאיר את המסך דלוק. כרום, סמסונג אינטרנט וספארי יכולים.",
  screenOnFailed: "הדפדפן לא איפשר להשאיר את המסך דלוק. מצב חיסכון בסוללה יכול לחסום את זה.",
  cookKeepOpen: "כדי שהטיימרים יצלצלו, משאירים את הדף פתוח.",
  cookNoSteps: "למתכון הזה עדיין אין שלבי הכנה.",
  cookMinutes: (n: number) => (n === 1 ? "דקה אחת" : `${n} דקות`),
  cookLen: (seconds: number) => {
    if (seconds < 60) return `${seconds} שניות`;
    const h = Math.floor(seconds / 3600);
    const m = Math.round((seconds % 3600) / 60);
    const hs = h === 1 ? "שעה" : h === 2 ? "שעתיים" : `${h} שעות`;
    if (h === 0) return m === 1 ? "דקה" : `${m} דקות`;
    return m === 0 ? hs : `${hs} ו-${m} דקות`;
  },

  autoPricesTitle: "עדכון מחירים אוטומטי (שופרסל, כל יום ראשון)",
  autoPricesNever: "עוד לא רץ עדכון.",
  autoPricesRunning: "עדכון רץ עכשיו.",
  autoPricesLastRun: (when: string, updated: number, same: number) =>
    `עדכון אחרון ${when}: ${updated} מחירים השתנו, ${same} נשארו כמו שהיו.`,
  autoPricesFailed: (when: string, err: string) => `העדכון ב־${when} נכשל: ${err}`,
  autoPricesSkipped: (n: number) => `${n} נשארו בלי שינוי`,
  skipReason: (r: string) =>
    r === "big_change" ? "המחיר זז יותר מדי, אז הוא מחכה לך"
    : r === "not_in_file" ? "המוצר לא הופיע ברשימת החנות"
    : r === "bad_price" ? "המחיר של החנות נראה שגוי"
    : r,
  applyBigChanges: "לעדכן גם שינויים גדולים",
  refreshPricesNow: "לעדכן מחירים עכשיו",
  reviewFollowedProducts: "לבחור לאיזה מוצר בחנות כל מצרך צמוד",
  followedProductsTitle: "מוצרי חנות לעדכון מחירים",
  followedProductsHelp:
    "כל מצרך יכול להיות צמוד למוצר אחד בשופרסל. יחידות למוצר הוא כמה מיחידות המצרך יש במוצר אחד, למשל 0.5 לאריזה של 500 גרם של מצרך שמתומחר לקילו. אפשר להשאיר את הקוד ריק כדי לשמור על המחיר שקבעת ידנית.",
  storeProduct: "מוצר בחנות",
  productCode: "קוד מוצר",
  unitsPerProduct: "יחידות למוצר",
  followOn: "לעדכן",
  noProductYet: "לא מקושר, המחיר נשאר כמו שקבעת",
  save: "שמירה",
};

const DICTS: Record<Lang, Dict> = { en, he };

export function t(lang: Lang): Dict {
  return DICTS[lang];
}

// Units are stored in English; only their label changes.
const UNIT_LABELS_HE: Record<string, string> = {
  g: "גרם",
  kg: "ק״ג",
  ml: "מ״ל",
  l: "ליטר",
  each: "יח׳",
  tsp: "כפית",
  tbsp: "כף",
  cup: "כוס",
  oz: "אונקייה",
  lb: "ליברה",
};

export function unitLabel(unit: string | null | undefined, lang: Lang): string {
  if (!unit) return "";
  return lang === "he" ? UNIT_LABELS_HE[unit] ?? unit : unit;
}

// The Hebrew name when the site is in Hebrew and one is set, otherwise the English name.
export function ingredientName(
  i: { name: string; name_he?: string | null },
  lang: Lang
): string {
  return lang === "he" && i.name_he ? i.name_he : i.name;
}

export function sortIngredients<T extends { name: string; name_he?: string | null }>(
  list: T[],
  lang: Lang
): T[] {
  return [...list].sort((a, b) =>
    ingredientName(a, lang).localeCompare(ingredientName(b, lang), lang)
  );
}
