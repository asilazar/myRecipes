// Terms of use, in Hebrew and English.

import type { Lang } from "@/lib/i18n";
import { LEGAL, type LegalDoc } from "@/lib/legal";

export function termsOfUse(lang: Lang): LegalDoc {
  const email = LEGAL.contactEmail;
  const owner = LEGAL.ownerName[lang];

  if (lang === "he") {
    return {
      title: "תנאי שימוש",
      intro: [
        `myRecipes הוא אתר מתכונים אישי וחינמי, שמופעל על ידי ${owner}. השימוש באתר כפוף לתנאים האלה ולמדיניות הפרטיות. אם אתם לא מסכימים להם, אל תשתמשו באתר. התנאים נכתבו בלשון רבים ומתייחסים לכל המגדרים.`,
      ],
      sections: [
        {
          heading: "השימוש באתר",
          list: [
            "כל אחד יכול לקרוא את המתכונים באתר בחינם ובלי להתחבר.",
            "כדי להוסיף מתכון, לשנות אותו או לסמן שהכנתם אותו, צריך להתחבר עם חשבון Google.",
            "רק מי שהוסיף מתכון יכול לשנות או למחוק אותו. מחירי המצרכים והגדרות העלות נקבעים על ידי בעל האתר.",
          ],
        },
        {
          heading: "תוכן שאתם מוסיפים",
          list: [
            "אתם אחראים לתוכן שאתם מוסיפים: מתכונים, תמונות והערות.",
            "מותר להעלות רק תוכן שכתבתם או צילמתם בעצמכם, או שיש לכם רשות להשתמש בו. אל תעתיקו מתכונים או תמונות מאתרים וספרים בלי רשות.",
            "התוכן שלכם נשאר שלכם. כשאתם מוסיפים אותו, אתם מרשים להציג אותו באתר לכל המבקרים, עם השם שלכם, כל עוד הוא נמצא באתר.",
            "אפשר למחוק מתכון שהוספתם בכל זמן.",
            "בעל האתר רשאי להסיר תוכן שמפר את התנאים האלה או את החוק, בלי הודעה מוקדמת.",
          ],
        },
        {
          heading: "מה אסור",
          list: [
            "להעלות תוכן פוגעני, מאיים, מטעה או בלתי חוקי.",
            "להעלות תוכן שמפר זכויות יוצרים או זכויות של אחרים.",
            "לפרסם פרטים אישיים של אנשים אחרים.",
            "לפרסם ספאם או פרסומות.",
            "לנסות לפרוץ לאתר, לשבש אותו או לאסוף ממנו מידע באופן אוטומטי.",
          ],
        },
        {
          heading: "מתכונים, עלויות ובריאות",
          list: [
            "המתכונים באתר הם למידע ולהשראה בלבד, ולא מהווים ייעוץ תזונתי או רפואי.",
            "עלות המתכון והמחירים הם הערכה בלבד. הם מבוססים על מחירי מצרכים בחנויות, ויכולים להיות לא מעודכנים או שונים מהמחיר בחנות.",
            "אם יש לכם אלרגיה, רגישות או מגבלה תזונתית, בדקו בעצמכם כל מצרך ותווית. רשימת המצרכים באתר יכולה להיות חלקית.",
            "הקפידו על כללי בטיחות במטבח ובטיחות מזון, כמו בישול בשר ועוף עד הסוף.",
          ],
        },
        {
          heading: "זכויות יוצרים",
          paragraphs: [
            "העיצוב, הקוד והשם של האתר שייכים לבעל האתר. מתכונים ותמונות שייכים למי שהוסיף אותם.",
          ],
        },
        {
          heading: "אחריות",
          paragraphs: [
            "האתר ניתן כמו שהוא (AS IS), בחינם, ובלי התחייבות שיהיה זמין תמיד, נקי מטעויות או מתאים לצורך מסוים. ככל שהחוק מאפשר, בעל האתר לא אחראי לנזק שייגרם משימוש באתר או מהסתמכות על התוכן שבו.",
          ],
        },
        {
          heading: "שינויים והפסקת השירות",
          paragraphs: [
            "בעל האתר רשאי לשנות את האתר ואת התנאים האלה, או להפסיק את פעילות האתר. תנאים מעודכנים יפורסמו בדף הזה עם תאריך עדכון חדש.",
          ],
        },
        {
          heading: "הדין החל",
          paragraphs: [
            "על התנאים האלה חל הדין הישראלי, וסמכות השיפוט נתונה לבתי המשפט המוסמכים בישראל.",
          ],
        },
        {
          heading: "יצירת קשר",
          paragraphs: [`לשאלות, לדיווח על תוכן בעייתי או לכל עניין אחר, אפשר לכתוב ל-${email}.`],
        },
      ],
    };
  }

  return {
    title: "Terms of use",
    intro: [
      `myRecipes is a free, personal recipe site run by ${owner}. Using the site means you accept these terms and the privacy policy. If you don't agree with them, please don't use the site.`,
    ],
    sections: [
      {
        heading: "Using the site",
        list: [
          "Anyone can read the recipes for free, without signing in.",
          "To add a recipe, change one or mark one as made, you need to sign in with a Google account.",
          "Only the person who added a recipe can change or delete it. Ingredient prices and cost settings are set by the site's owner.",
        ],
      },
      {
        heading: "Content you add",
        list: [
          "You're responsible for what you add: recipes, photos and notes.",
          "Only upload content you wrote or photographed yourself, or have permission to use. Don't copy recipes or photos from websites or books without permission.",
          "Your content stays yours. By adding it, you allow the site to show it to all visitors, with your name, for as long as it's on the site.",
          "You can delete a recipe you added at any time.",
          "The site's owner may remove content that breaks these terms or the law, without notice.",
        ],
      },
      {
        heading: "What's not allowed",
        list: [
          "Offensive, threatening, misleading or illegal content.",
          "Content that infringes copyright or other people's rights.",
          "Other people's personal details.",
          "Spam or advertising.",
          "Trying to break into the site, disrupt it or scrape it automatically.",
        ],
      },
      {
        heading: "Recipes, costs and health",
        list: [
          "Recipes on the site are for information and inspiration only, and aren't nutritional or medical advice.",
          "Recipe costs and prices are estimates only. They're based on store prices for ingredients, and may be out of date or differ from what you pay in the store.",
          "If you have an allergy, intolerance or dietary restriction, check every ingredient and label yourself. The ingredient list on the site may be incomplete.",
          "Follow kitchen and food safety rules, such as cooking meat and poultry all the way through.",
        ],
      },
      {
        heading: "Copyright",
        paragraphs: [
          "The site's design, code and name belong to the site's owner. Recipes and photos belong to the people who added them.",
        ],
      },
      {
        heading: "Liability",
        paragraphs: [
          "The site is provided as is, for free, with no promise that it will always be available, free of errors or fit for any particular purpose. As far as the law allows, the site's owner isn't liable for any damage caused by using the site or relying on its content.",
        ],
      },
      {
        heading: "Changes and ending the service",
        paragraphs: [
          "The site's owner may change the site and these terms, or stop running the site. Updated terms will be posted on this page with a new date.",
        ],
      },
      {
        heading: "Governing law",
        paragraphs: [
          "These terms are governed by the laws of Israel, and the competent courts in Israel have jurisdiction.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [`For questions, to report a problem with content, or anything else, write to ${email}.`],
      },
    ],
  };
}
