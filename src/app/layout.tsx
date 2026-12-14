import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Rubik } from "next/font/google";
import "./globals.css";
import { BottomNav, TopNav, type NavLabels } from "@/components/Nav";
import Icon from "@/components/Icon";
import { getLang } from "@/lib/lang";
import { dirOf, t } from "@/lib/i18n";
import { setLanguage } from "./lang-actions";

// Rubik covers both Hebrew and Latin letters.
const rubik = Rubik({
  subsets: ["latin", "hebrew"],
  variable: "--font-rubik",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: "myRecipes",
    description: t(lang).appDescription,
    applicationName: "myRecipes",
    appleWebApp: {
      capable: true,
      title: "myRecipes",
      statusBarStyle: "default",
    },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#faf8f4",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const tr = t(lang);
  const other = lang === "he" ? "en" : "he";
  const labels: NavLabels = {
    recipes: tr.navRecipes,
    favorites: tr.navFavorites,
    ingredients: tr.navIngredients,
    settings: tr.navSettings,
    newShort: tr.navNewShort,
  };
  const langSwitch = (
    <form action={setLanguage}>
      <input type="hidden" name="lang" value={other} />
      <button
        type="submit"
        lang={other}
        title={tr.switchToTitle}
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-stone-600 hover:bg-stone-100"
      >
        <Icon name="world" className="h-4 w-4" />
        {tr.switchTo}
      </button>
    </form>
  );
  return (
    <html lang={lang} dir={dirOf(lang)} className={rubik.variable}>
      <body className="min-h-screen bg-cream font-sans text-stone-900 antialiased">
        <header className="sticky top-0 z-30 border-b border-stone-200/70 bg-cream/90 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 md:px-6">
            <Link
              href="/"
              className="flex items-center gap-2 text-xl font-semibold tracking-tight"
              dir="ltr"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-600 text-white">
                <Icon name="chef" className="h-5 w-5" />
              </span>
              myRecipes
            </Link>
            <div className="hidden flex-1 justify-center md:flex">
              <Suspense fallback={null}>
                <TopNav labels={labels} />
              </Suspense>
            </div>
            <div className="flex items-center gap-2">
              {langSwitch}
              <Link href="/recipes/new" className="btn-primary hidden md:inline-flex">
                <Icon name="plus" className="h-4 w-4" />
                {tr.navNewShort}
              </Link>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 md:px-6 md:pb-12 md:pt-8">
          {children}
        </main>
        <Suspense fallback={null}>
          <BottomNav labels={labels} />
        </Suspense>
      </body>
    </html>
  );
}
