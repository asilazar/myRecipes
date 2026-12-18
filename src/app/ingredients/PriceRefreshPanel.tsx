import Link from "next/link";
import { createUserClient } from "@/lib/auth";
import { t, type Lang } from "@/lib/i18n";
import { refreshPricesNow } from "./refresh-actions";

type Skipped = { ingredient: string; reason: string; old_cents?: number; new_cents?: number };

// Owner-only box on the ingredients page: last update and a button to run one now.
export default async function PriceRefreshPanel({ lang }: { lang: Lang }) {
  const tr = t(lang);
  const supabase = await createUserClient();
  const { data: runs } = await supabase
    .from("price_refresh_runs")
    .select("started_at, status, trigger, updated_count, unchanged_count, skipped, error")
    .order("started_at", { ascending: false })
    .limit(1);
  const last = runs?.[0];
  const skipped: Skipped[] = Array.isArray(last?.skipped) ? last.skipped : [];
  const when = last
    ? new Date(last.started_at).toLocaleString(lang === "he" ? "he-IL" : "en-GB", {
        timeZone: "Asia/Jerusalem",
        dateStyle: "medium",
        timeStyle: "short",
      })
    : null;

  return (
    <div className="card p-4 mb-6 text-sm space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-medium">{tr.autoPricesTitle}</div>
          <div className="text-stone-600">
            {last
              ? last.status === "failed"
                ? tr.autoPricesFailed(when!, last.error ?? "")
                : last.status === "running"
                  ? tr.autoPricesRunning
                  : tr.autoPricesLastRun(when!, last.updated_count ?? 0, last.unchanged_count ?? 0)
              : tr.autoPricesNever}
          </div>
        </div>
        <form action={refreshPricesNow} className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1 text-stone-600">
            <input type="checkbox" name="apply_big_changes" />
            {tr.applyBigChanges}
          </label>
          <button type="submit" className="btn-primary">
            {tr.refreshPricesNow}
          </button>
        </form>
      </div>
      {skipped.length > 0 && (
        <details>
          <summary className="cursor-pointer text-stone-600">
            {tr.autoPricesSkipped(skipped.length)}
          </summary>
          <ul className="mt-2 space-y-1 text-stone-600">
            {skipped.map((s, i) => (
              <li key={i}>
                {s.ingredient}: {tr.skipReason(s.reason)}
              </li>
            ))}
          </ul>
        </details>
      )}
      <Link href="/ingredients/prices" className="text-stone-600 hover:underline">
        {tr.reviewFollowedProducts}
      </Link>
    </div>
  );
}
