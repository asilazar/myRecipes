import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { LEGAL, type LegalDoc } from "@/lib/legal";

// Turns the contact address inside a line of text into an email link.
function withEmailLink(text: string) {
  const email = LEGAL.contactEmail;
  if (!email.includes("@") || !text.includes(email)) return text;
  const parts = text.split(email);
  return parts.flatMap((part, i) =>
    i === 0
      ? [part]
      : [
          <a key={i} href={`mailto:${email}`} className="text-brand-700 underline" dir="ltr">
            {email}
          </a>,
          part,
        ]
  );
}

const PAGES = [
  { href: "/privacy", key: "legalPrivacy" },
  { href: "/terms", key: "legalTerms" },
  { href: "/accessibility", key: "legalAccessibility" },
] as const;

// One legal page: title, last update, intro and numbered sections.
export default function LegalPage({
  doc,
  lang,
  current,
}: {
  doc: LegalDoc;
  lang: Lang;
  current: "/privacy" | "/terms" | "/accessibility";
}) {
  const tr = t(lang);
  return (
    <article className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold">{doc.title}</h1>
      <p className="mt-1 text-sm text-stone-600">
        {tr.legalUpdated} {doc.updated ?? LEGAL.updated[lang]}
      </p>
      <div className="mt-5 space-y-3 leading-relaxed text-stone-800">
        {doc.intro.map((p, i) => (
          <p key={i}>{withEmailLink(p)}</p>
        ))}
      </div>
      <ol className="mt-8 space-y-7">
        {doc.sections.map((s, i) => (
          <li key={i}>
            <section aria-labelledby={`legal-s${i}`}>
              <h2 id={`legal-s${i}`} className="text-lg font-semibold">
                {i + 1}. {s.heading}
              </h2>
              <div className="mt-2 space-y-2 leading-relaxed text-stone-800">
                {s.paragraphs && s.list && s.paragraphs.length === 1 && s.paragraphs[0].endsWith(":") ? (
                  <>
                    <p>{withEmailLink(s.paragraphs[0])}</p>
                    <ul className="list-disc space-y-1.5 ps-5">
                      {s.list.map((item, j) => (
                        <li key={j}>{withEmailLink(item)}</li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <>
                    {s.list && (
                      <ul className="list-disc space-y-1.5 ps-5">
                        {s.list.map((item, j) => (
                          <li key={j}>{withEmailLink(item)}</li>
                        ))}
                      </ul>
                    )}
                    {s.paragraphs?.map((p, j) => (
                      <p key={j}>{withEmailLink(p)}</p>
                    ))}
                  </>
                )}
              </div>
            </section>
          </li>
        ))}
      </ol>
      <nav aria-label={tr.legalNavLabel} className="mt-10 border-t border-stone-200 pt-5">
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {PAGES.filter((p) => p.href !== current).map((p) => (
            <li key={p.href}>
              <Link href={p.href} className="text-brand-700 underline">
                {tr[p.key]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
