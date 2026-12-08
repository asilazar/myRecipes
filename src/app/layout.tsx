import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "myRecipes",
  description: "My personal recipe collection",
  applicationName: "myRecipes",
  appleWebApp: {
    capable: true,
    title: "myRecipes",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#1a1a1a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <header className="border-b border-neutral-200 bg-white">
          <div className="mx-auto max-w-5xl px-6 py-4 flex items-center justify-between">
            <Link href="/" className="text-xl font-semibold tracking-tight">
              myRecipes
            </Link>
            <nav className="flex items-center gap-4 text-sm">
              <Link href="/" className="hover:underline">Recipes</Link>
              <Link href="/?fav=1" className="hover:underline">Favorites</Link>
              <Link href="/ingredients" className="hover:underline">Ingredients</Link>
              <Link href="/settings" className="hover:underline">Settings</Link>
              <Link
                href="/recipes/new"
                className="rounded-md bg-neutral-900 text-white px-3 py-1.5 hover:bg-neutral-700"
              >
                + New
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
