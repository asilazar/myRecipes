// Accessibility statement, in Hebrew and English.
// It only claims what the site really does. If a full check against
// Israeli Standard 5568 (WCAG level AA) is done, update the "level" section.

import type { Lang } from "@/lib/i18n";
import { LEGAL, type LegalDoc } from "@/lib/legal";

export function accessibilityStatement(lang: Lang): LegalDoc {
  const email = LEGAL.contactEmail;
  const owner = LEGAL.ownerName[lang];

  if (lang === "he") {
    return {
      title: "הצהרת נגישות",
      updated: "19 בדצמבר 2026",
      intro: [
        "חשוב שכל אחד יוכל להשתמש באתר, כולל אנשים עם מוגבלות. האתר נבנה מתוך כוונה לעמוד בתקן הישראלי 5568, שמבוסס על הנחיות WCAG 2.0 ברמה AA.",
      ],
      sections: [
        {
          heading: "מה כבר נעשה באתר",
          list: [
            "השפה והכיוון של כל דף מוגדרים: עברית מימין לשמאל ואנגלית משמאל לימין, כך שקוראי מסך מקריאים נכון.",
            "האתר מתאים את עצמו לכל גודל מסך, ואפשר להגדיל בו את הטקסט עם כלי ההגדלה של הדפדפן או של הטלפון.",
            "לתמונות המתכונים יש טקסט חלופי עם שם המתכון.",
            "לכפתורים שיש בהם רק סמל, ולשדות בטפסים, יש תווית לקוראי מסך.",
            "צבעי הטקסט עומדים ביחס הניגודיות שהתקן דורש מול הרקע.",
            "אפשר לנווט באתר במקלדת: יש קישור לדילוג לתוכן הראשי, ומסגרת בולטת מסמנת את הרכיב שנבחר.",
            "מבנה הדפים בנוי מכותרות, רשימות וקישורים רגילים, כדי שיהיה קל לנווט בהם.",
            "אפשר לעבור לשפה אחרת וליחידות מידה אחרות בדף ההגדרות.",
          ],
        },
        {
          heading: "רמת הנגישות ומגבלות ידועות",
          paragraphs: [
            "בדצמבר 2026 נבדק קוד האתר מול התקן, ומה שנמצא תוקן. האתר עדיין לא נבדק על ידי מורשה נגישות או עם כל קוראי המסך, ולכן ייתכן שנשארו בעיות. אם נתקלתם בבעיה, נשמח לדעת ולתקן.",
          ],
        },
        {
          heading: "דיווח על בעיית נגישות",
          paragraphs: [
            `אם משהו באתר לא נגיש לכם, או שאתם צריכים מידע בדרך אחרת, כתבו ל-${owner} בכתובת ${email}. כדי שיהיה קל לטפל בפנייה, כדאי לציין באיזה דף הבעיה, מה ניסיתם לעשות, ובאיזה דפדפן או טכנולוגיה מסייעת השתמשתם.`,
            "תקבלו תשובה בהקדם, ולכל המאוחר בתוך 30 יום.",
          ],
        },
      ],
    };
  }

  return {
    title: "Accessibility statement",
    updated: "December 19, 2026",
    intro: [
      "It matters that everyone can use this site, including people with disabilities. The site is built with the aim of meeting Israeli Standard 5568, which is based on the WCAG 2.0 guidelines at level AA.",
    ],
    sections: [
      {
        heading: "What the site already does",
        list: [
          "Every page sets its language and direction: Hebrew right to left and English left to right, so screen readers read it correctly.",
          "The site adapts to any screen size, and you can enlarge the text with your browser's or phone's zoom.",
          "Recipe photos have alternative text with the recipe's name.",
          "Buttons that only show an icon, and form fields, have a label for screen readers.",
          "Text colors meet the contrast ratio the standard requires against their background.",
          "You can use the site with a keyboard: there's a link to skip to the main content, and a clear outline marks whatever you've selected.",
          "Pages are built from headings, lists and ordinary links, so they're easy to navigate.",
          "You can switch language and units on the settings page.",
        ],
      },
      {
        heading: "Accessibility level and known limits",
        paragraphs: [
          "In December 2026 the site's code was checked against the standard, and what was found was fixed. The site hasn't yet been checked by a certified accessibility expert or with every screen reader, so some problems may remain. If you run into a problem, please say so and it will be fixed.",
        ],
      },
      {
        heading: "Reporting an accessibility problem",
        paragraphs: [
          `If something on the site isn't accessible to you, or you need information in another way, write to ${owner} at ${email}. It helps to say which page has the problem, what you were trying to do, and which browser or assistive technology you used.`,
          "You'll get an answer as soon as possible, and within 30 days at the latest.",
        ],
      },
    ],
  };
}
