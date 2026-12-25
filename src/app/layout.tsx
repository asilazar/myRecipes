import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Rubik } from "next/font/google";
import "./globals.css";
import { BottomNav, TopNav, type NavLabels } from "@/components/Nav";
import Icon from "@/components/Icon";
import { getLang } from "@/lib/lang";
import { getCurrentUser } from "@/lib/auth";
import UserMenu from "@/components/UserMenu";
import { dirOf, t } from "@/lib/i18n";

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
  const [lang, user] = await Promise.all([getLang(), getCurrentUser()]);
  const tr = t(lang);
  const labels: NavLabels = {
    recipes: tr.navRecipes,
    favorites: tr.navFavorites,
    ingredients: tr.navIngredients,
    settings: tr.navSettings,
    newShort: tr.navNewShort,
  };
  return (
    <html lang={lang} dir={dirOf(lang)} className={rubik.variable}>
      <body className="min-h-screen bg-cream font-sans text-stone-900 antialiased print:min-h-0 print:bg-white">
        <a
          href="#main"
          className="sr-only print:hidden focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-brand-700 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          {tr.skipToContent}
        </a>
        <header className="sticky top-0 z-30 print:hidden border-b border-stone-200/70 bg-cream/90 backdrop-blur">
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
              <Link href="/recipes/new" className="btn-primary hidden md:inline-flex">
                <Icon name="plus" className="h-4 w-4" />
                {tr.navNewShort}
              </Link>
              <UserMenu
                user={user}
                labels={{ signInShort: tr.signInShort, signIn: tr.signIn, signOut: tr.signOut }}
              />
            </div>
          </div>
        </header>
        <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 pb-8 pt-5 md:px-6 md:pb-10 md:pt-8 print:m-0 print:max-w-none print:p-0">
          {children}
        </main>
        <footer className="border-t border-stone-200/70 print:hidden">
          <nav
            aria-label={tr.legalNavLabel}
            className="mx-auto max-w-6xl px-4 pb-28 pt-5 text-sm text-stone-600 md:px-6 md:pb-8"
          >
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              <li>
                <Link href="/privacy" className="hover:text-stone-800 hover:underline">
                  {tr.legalPrivacy}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-stone-800 hover:underline">
                  {tr.legalTerms}
                </Link>
              </li>
              <li>
                <Link href="/accessibility" className="hover:text-stone-800 hover:underline">
                  {tr.legalAccessibility}
                </Link>
              </li>
            </ul>
          </nav>
        </footer>
        <Suspense fallback={null}>
          <BottomNav labels={labels} />
        </Suspense>
      </body>
    </html>
  );
}
