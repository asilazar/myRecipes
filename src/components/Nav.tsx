"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import Icon, { type IconName } from "./Icon";

export type NavLabels = {
  recipes: string;
  favorites: string;
  ingredients: string;
  settings: string;
  newShort: string;
};

type Item = { key: string; href: string; icon: IconName; label: string };

function items(l: NavLabels): Item[] {
  return [
    { key: "recipes", href: "/", icon: "home", label: l.recipes },
    { key: "favorites", href: "/?fav=1", icon: "star", label: l.favorites },
    { key: "new", href: "/recipes/new", icon: "plus", label: l.newShort },
    { key: "ingredients", href: "/ingredients", icon: "basket", label: l.ingredients },
    { key: "settings", href: "/settings", icon: "settings", label: l.settings },
  ];
}

function useActiveKey(): string | null {
  const pathname = usePathname();
  const params = useSearchParams();
  if (pathname === "/") return params.get("fav") === "1" ? "favorites" : "recipes";
  if (pathname === "/recipes/new") return "new";
  if (pathname.startsWith("/recipes/")) return "recipes";
  if (pathname.startsWith("/ingredients")) return "ingredients";
  if (pathname.startsWith("/settings")) return "settings";
  return null;
}

// Links across the top of the page on computers. The New button is drawn by the header.
export function TopNav({ labels }: { labels: NavLabels }) {
  const active = useActiveKey();
  return (
    <nav className="flex items-center gap-1 text-sm">
      {items(labels)
        .filter((i) => i.key !== "new")
        .map((i) => (
          <Link
            key={i.key}
            href={i.href}
            aria-current={active === i.key ? "page" : undefined}
            className={`rounded-full px-3 py-1.5 transition-colors ${
              active === i.key
                ? "bg-brand-50 text-brand-700 font-medium"
                : "text-stone-600 hover:bg-stone-100"
            }`}
          >
            {i.label}
          </Link>
        ))}
    </nav>
  );
}

// The tab bar at the bottom of the screen on phones.
export function BottomNav({ labels }: { labels: NavLabels }) {
  const active = useActiveKey();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 print:hidden border-t border-stone-200 bg-white/95 backdrop-blur pb-safe md:hidden">
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {items(labels).map((i) => {
          const on = active === i.key;
          if (i.key === "new") {
            return (
              <li key={i.key} className="flex justify-center">
                <Link
                  href={i.href}
                  aria-label={i.label}
                  aria-current={on ? "page" : undefined}
                  className="-mt-5 flex h-14 w-14 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg shadow-brand-600/30 ring-4 ring-cream hover:bg-brand-700"
                >
                  <Icon name="plus" className="h-7 w-7" />
                </Link>
              </li>
            );
          }
          return (
            <li key={i.key}>
              <Link
                href={i.href}
                aria-current={on ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 py-2 text-[11px] ${
                  on ? "text-brand-700 font-medium" : "text-stone-600"
                }`}
              >
                <Icon name={i.icon} className="h-6 w-6" filled={on && i.key === "favorites"} />
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
