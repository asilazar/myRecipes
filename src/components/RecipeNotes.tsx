import { Fragment, type ReactNode } from "react";
import { headingOf, lines } from "@/lib/recipes";

// **bold** and plain https links inside a line of notes.
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|(https:\/\/[^\s)]+)/g;
  let pos = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > pos) out.push(text.slice(pos, m.index));
    if (m[1] !== undefined) out.push(<strong key={m.index}>{m[1]}</strong>);
    else
      out.push(
        <a
          key={m.index}
          href={m[2]}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="text-brand-700 underline underline-offset-2"
        >
          {m[2]}
        </a>
      );
    pos = m.index + m[0].length;
  }
  if (pos < text.length) out.push(text.slice(pos));
  return out;
}

type Block =
  | { kind: "heading"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "para"; text: string };

// Notes are free text: "# " lines are headings, "- " lines are bullets, the rest are paragraphs.
function blocksOf(text: string): Block[] {
  const blocks: Block[] = [];
  for (const line of lines(text)) {
    const h = headingOf(line);
    if (h !== null) {
      blocks.push({ kind: "heading", text: h });
      continue;
    }
    const bullet = line.match(/^[-*•]\s+(.+)$/);
    if (bullet) {
      const last = blocks[blocks.length - 1];
      if (last?.kind === "list") last.items.push(bullet[1]);
      else blocks.push({ kind: "list", items: [bullet[1]] });
      continue;
    }
    blocks.push({ kind: "para", text: line });
  }
  return blocks;
}

export default function RecipeNotes({ text, title }: { text: string; title: string }) {
  const blocks = blocksOf(text);
  if (blocks.length === 0) return null;
  return (
    <section className="card mt-6 p-5">
      <h2 className="mb-3 text-lg font-semibold">{title}</h2>
      <div className="space-y-3 text-[15px] leading-relaxed" dir="auto">
        {blocks.map((b, n) => (
          <Fragment key={n}>
            {b.kind === "heading" && (
              <h3 className="pt-2 font-semibold text-brand-700 first:pt-0" dir="auto">
                {inline(b.text)}
              </h3>
            )}
            {b.kind === "para" && <p dir="auto">{inline(b.text)}</p>}
            {b.kind === "list" && (
              <ul className="space-y-1.5">
                {b.items.map((it, i) => (
                  <li key={i} className="flex gap-3" dir="auto">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                    <span>{inline(it)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Fragment>
        ))}
      </div>
    </section>
  );
}
