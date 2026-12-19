// Shared facts for the legal pages (privacy, terms, accessibility).

import type { Lang } from "./i18n";

export const LEGAL = {
  // The person who runs the site and is responsible for its data.
  ownerName: { he: "אסי לזר", en: "Asi Lazar" },
  // Where visitors write about privacy, accessibility or anything else.
  contactEmail: "Asi.lazar@gmail.com",
  // Shown at the top of each page. Update it whenever a page changes.
  updated: { he: "18 בדצמבר 2026", en: "December 18, 2026" },
} as const;

export type LegalSection = {
  heading: string;
  paragraphs?: string[];
  list?: string[];
};

export type LegalDoc = {
  title: string;
  // Last update of this page, when it differs from the shared date above.
  updated?: string;
  intro: string[];
  sections: LegalSection[];
};

export function ownerName(lang: Lang): string {
  return LEGAL.ownerName[lang];
}
