import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { getLang } from "@/lib/lang";
import { dirOf, t } from "@/lib/i18n";
import { setLanguage } from "./lang-actions";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: "myRecipes",
    description: t(lang).appDescription,
    applicationName: "myRecipes",
    appleWebApp: {
      capable: true,
      title: "myRecipes",
      statusBarStyle: "black-translucent",
    },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#1a1a1a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const tr = t(lang);
  const other = lang === "he" ? "en" : "he";
  return (
    <html lang={lang} dir={dirOf(lang)}>
      <body className="min-h-screen antialiased">
        <header className="border-b border-neutral-200 bg-white">
          <div className="mx-auto max-w-5xl px-6 py-4 flex flex-wrap items-center justify-between gap-3">
            <Link href="/" className="text-xl font-semibold tracking-tight" dir="ltr">
              myRecipes
            </Link>
            <nav className="flex flex-wrap items-center gap-4 text-sm">
              <Link href="/" className="hover:underline">{tr.navRecipes}</Link>
              <Link href="/?fav=1" className="hover:underline">{tr.navFavorites}</Link>
              <Link href="/ingredients" className="hover:underline">{tr.navIngredients}</Link>
              <Link href="/settings" className="hover:underline">{tr.navSettings}</Link>
              <Link
                href="/recipes/new"
                className="rounded-md bg-neutral-900 text-white px-3 py-1.5 hover:bg-neutral-700"
              >
                {tr.navNew}
              </Link>
              <form action={setLanguage}>
                <input type="hidden" name="lang" value={other} />
                <button
                  type="submit"
                  lang={other}
                  title={tr.switchToTitle}
                  className="rounded-md border border-neutral-300 bg-white px-3 py-1.5 hover:bg-neutral-50"
                >
                  {tr.switchTo}
                </button>
              </form>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
