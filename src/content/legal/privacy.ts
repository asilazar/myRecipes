// Privacy policy, in Hebrew and English. It describes what this site really
// collects today: Google sign-in, recipes people add, essential cookies only.
// If the site starts collecting something new (analytics, a contact form,
// newsletters), update this page first.

import type { Lang } from "@/lib/i18n";
import { LEGAL, type LegalDoc } from "@/lib/legal";

export function privacyPolicy(lang: Lang): LegalDoc {
  const email = LEGAL.contactEmail;
  const owner = LEGAL.ownerName[lang];

  if (lang === "he") {
    return {
      title: "מדיניות פרטיות",
      intro: [
        `myRecipes הוא אתר מתכונים אישי וחינמי. הדף הזה מסביר איזה מידע נאסף באתר, למה, עם מי הוא משותף ומה הזכויות שלכם, לפי חוק הגנת הפרטיות, התשמ"א-1981.`,
      ],
      sections: [
        {
          heading: "מי אחראי על המידע",
          paragraphs: [
            `מפעיל האתר והאחראי על המידע שנאסף בו: ${owner}. בכל שאלה או בקשה על המידע שלכם אפשר לכתוב ל-${email}.`,
          ],
        },
        {
          heading: "איזה מידע נאסף",
          list: [
            "גלישה בלי התחברות: לא מבקשים מכם שום פרט. השרתים שמאחסנים את האתר רושמים באופן אוטומטי מידע טכני, כמו כתובת IP, סוג הדפדפן והדף שביקשתם, כדי שהאתר יעבוד ויהיה מאובטח.",
            "התחברות עם Google: כשמתחברים, Google מעבירה לאתר את השם, כתובת האימייל, תמונת הפרופיל ומזהה החשבון. השם והתמונה נשמרים בפרופיל שמוצג ליד מתכונים שהוספתם. כתובת האימייל לא מוצגת באתר.",
            "תוכן שאתם מוסיפים: מתכונים, תמונות, הערות ומצרכים שאתם מוסיפים מוצגים לכל מי שנכנס לאתר, יחד עם השם והתמונה שלכם.",
            "סימוני \"הכנתי את זה\": המתכונים שסימנתם שהכנתם, והתאריך, נשמרים בחשבון שלכם. מבקרים אחרים לא רואים אותם.",
          ],
        },
        {
          heading: "עוגיות ואחסון בדפדפן",
          paragraphs: [
            "האתר משתמש רק בעוגיות שהוא צריך כדי לעבוד:",
          ],
          list: [
            "עוגיות התחברות, שמשאירות אתכם מחוברים.",
            "עוגיות שזוכרות את השפה ואת יחידות המידה שבחרתם.",
            "במצב בישול, השלב שבו אתם נמצאים נשמר בדפדפן שלכם בלבד (localStorage), כדי שתוכלו לחזור אליו.",
            "אם הדלקתם את האפשרות \"מסך דלוק\", הבחירה הזו נשמרת בדפדפן שלכם בלבד (localStorage).",
          ],
        },
        {
          heading: "מה לא נאסף",
          paragraphs: [
            "אין באתר פרסומות, עוגיות פרסום או כלים למדידת גולשים (כמו Google Analytics). המידע לא נמכר ולא משמש לשיווק.",
          ],
        },
        {
          heading: "למה המידע נאסף",
          list: [
            "כדי להפעיל את האתר ולהציג את המתכונים.",
            "כדי להראות מי הוסיף כל מתכון, ולאפשר רק לו לשנות או למחוק אותו.",
            "כדי לשמור את ההעדפות ואת הסימונים שלכם.",
            "כדי לשמור על האתר מאובטח ולטפל בתקלות.",
          ],
        },
        {
          heading: "האם חובה למסור מידע",
          paragraphs: [
            "אין חובה בחוק למסור לאתר מידע. אפשר לקרוא את כל המתכונים בלי להתחבר. בלי התחברות אי אפשר להוסיף מתכונים, לשנות אותם או לסמן שהכנתם אותם.",
          ],
        },
        {
          heading: "עם מי המידע משותף",
          paragraphs: [
            "המידע עובר רק לספקי שירות שהאתר צריך כדי לעבוד, ורק לצורך זה:",
          ],
          list: [
            "Supabase: מסד הנתונים, ההתחברות ואחסון התמונות. השרתים נמצאים בפרנקפורט, גרמניה.",
            "Vercel: אחסון האתר עצמו. השרתים נמצאים בארצות הברית ובמקומות נוספים בעולם.",
            "Google: ההתחברות. תמונות הפרופיל נטענות מהשרתים של Google, ולכן Google יכולה לראות את כתובת ה-IP של מי שצופה בהן.",
          ],
        },
        {
          heading: "העברת מידע אל מחוץ לישראל",
          paragraphs: [
            "השרתים של ספקי השירות נמצאים מחוץ לישראל, באיחוד האירופי ובארצות הברית. כשאתם משתמשים באתר, המידע שלכם נשמר שם.",
          ],
        },
        {
          heading: "כמה זמן המידע נשמר",
          paragraphs: [
            "המידע נשמר כל עוד החשבון שלכם קיים. אם תבקשו למחוק את החשבון, הפרופיל והסימונים שלכם יימחקו. מתכונים שהוספתם יימחקו או יישארו בלי שם, לפי מה שתבקשו. מידע טכני שהשרתים רושמים נמחק באופן אוטומטי לפי המדיניות של ספקי השירות.",
          ],
        },
        {
          heading: "אבטחת מידע",
          paragraphs: [
            "החיבור לאתר מוצפן (HTTPS), ומסד הנתונים מוגדר כך שכל אחד יכול לשנות רק את המתכונים והסימונים שלו. אף מערכת לא מאובטחת לגמרי, ואם יתגלה אירוע אבטחה שנוגע למידע שלכם, תקבלו הודעה כפי שהחוק דורש.",
          ],
        },
        {
          heading: "הזכויות שלכם",
          list: [
            "לעיין במידע ששמור עליכם (סעיף 13 לחוק).",
            "לבקש לתקן מידע לא נכון, או למחוק אותו (סעיף 14 לחוק).",
            "לבקש למחוק את החשבון שלכם.",
          ],
          paragraphs: [
            `כדי להשתמש בזכויות האלה, כתבו ל-${email}. תקבלו תשובה בתוך 30 יום.`,
          ],
        },
        {
          heading: "ילדים",
          paragraphs: [
            "האתר לא מיועד לילדים. כדי להתחבר צריך חשבון Google, ול-Google יש גיל מינימום משלה.",
          ],
        },
        {
          heading: "שינויים במדיניות",
          paragraphs: [
            "אם המדיניות תשתנה, הנוסח החדש יפורסם בדף הזה עם תאריך עדכון חדש. אם השינוי מהותי, תופיע על כך הודעה באתר.",
          ],
        },
      ],
    };
  }

  return {
    title: "Privacy policy",
    intro: [
      "myRecipes is a free, personal recipe site. This page explains what information the site collects, why, who it is shared with and what your rights are, under Israel's Privacy Protection Law, 5741-1981.",
    ],
    sections: [
      {
        heading: "Who is responsible for your data",
        paragraphs: [
          `The site is run by ${owner}, who is responsible for the information collected on it. For any question or request about your data, write to ${email}.`,
        ],
      },
      {
        heading: "What we collect",
        list: [
          "Browsing without signing in: we don't ask for any details. The servers that host the site automatically record technical information, such as your IP address, browser type and the page you asked for, so the site works and stays secure.",
          "Signing in with Google: when you sign in, Google gives the site your name, email address, profile picture and account ID. Your name and picture are saved in a profile shown next to recipes you add. Your email address is never shown on the site.",
          "Content you add: recipes, photos, notes and ingredients you add are shown to everyone who visits, together with your name and picture.",
          "\"I made this\" marks: the recipes you mark as made, and the date, are saved to your account. Other visitors can't see them.",
        ],
      },
      {
        heading: "Cookies and browser storage",
        paragraphs: ["The site only uses cookies it needs in order to work:"],
        list: [
          "Sign-in cookies, which keep you signed in.",
          "Cookies that remember the language and units you chose.",
          "In cooking mode, the step you're on is saved only in your own browser (localStorage), so you can come back to it.",
          "If you use \"Screen on\", that choice is saved only in your own browser (localStorage).",
        ],
      },
      {
        heading: "What we don't collect",
        paragraphs: [
          "The site has no ads, advertising cookies or visitor tracking tools (such as Google Analytics). Your information is never sold or used for marketing.",
        ],
      },
      {
        heading: "Why we collect it",
        list: [
          "To run the site and show the recipes.",
          "To show who added each recipe, and let only that person change or delete it.",
          "To save your preferences and marks.",
          "To keep the site secure and fix problems.",
        ],
      },
      {
        heading: "Do you have to give us information?",
        paragraphs: [
          "No law requires you to give the site any information. You can read every recipe without signing in. Without signing in, you can't add or change recipes, or mark them as made.",
        ],
      },
      {
        heading: "Who we share it with",
        paragraphs: ["Your information goes only to the service providers the site needs to work, and only for that purpose:"],
        list: [
          "Supabase: the database, sign-in and photo storage. Its servers are in Frankfurt, Germany.",
          "Vercel: hosting for the site itself. Its servers are in the United States and other places around the world.",
          "Google: sign-in. Profile pictures load from Google's servers, so Google can see the IP address of anyone viewing them.",
        ],
      },
      {
        heading: "Transfers outside Israel",
        paragraphs: [
          "The service providers' servers are outside Israel, in the European Union and the United States. When you use the site, your information is stored there.",
        ],
      },
      {
        heading: "How long we keep it",
        paragraphs: [
          "Your information is kept as long as your account exists. If you ask to delete your account, your profile and marks are deleted. Recipes you added are deleted or kept without your name, as you choose. Technical information recorded by the servers is deleted automatically under the service providers' own policies.",
        ],
      },
      {
        heading: "Security",
        paragraphs: [
          "Connections to the site are encrypted (HTTPS), and the database is set up so that each person can only change their own recipes and marks. No system is completely secure, and if a security incident affects your information, you will be told as the law requires.",
        ],
      },
      {
        heading: "Your rights",
        list: [
          "To see the information held about you (section 13 of the law).",
          "To ask for wrong information to be corrected or deleted (section 14 of the law).",
          "To ask for your account to be deleted.",
        ],
        paragraphs: [`To use these rights, write to ${email}. You'll get an answer within 30 days.`],
      },
      {
        heading: "Children",
        paragraphs: [
          "The site isn't meant for children. Signing in needs a Google account, and Google sets its own minimum age.",
        ],
      },
      {
        heading: "Changes to this policy",
        paragraphs: [
          "If this policy changes, the new version will be posted on this page with a new date. If the change is significant, the site will show a notice about it.",
        ],
      },
    ],
  };
}
