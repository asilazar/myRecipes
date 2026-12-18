// refresh-prices: reads Shufersal's published price file (required by Israeli
// price-transparency law) and updates ingredient prices that have a linked product
// in public.ingredient_price_sources.
//
// Who can run it:
// - the weekly database job, with the x-cron-secret header (CRON_SECRET secret)
// - the site's owner, from the button on the ingredients page (their sign-in token)
//
// Prices it won't change on its own: ingredients with no linked product, products
// missing from today's file, and changes bigger than BIG_CHANGE either way. Those
// are listed in the run so the owner can look. The button can apply big changes.
import { createClient } from "npm:@supabase/supabase-js@2";

const STORE = "413"; // Shufersal ONLINE
const LIST_URL = `https://prices.shufersal.co.il/FileObject/UpdateCategory?catID=2&storeId=${STORE}`;
const BIG_CHANGE = 1.6; // 60% up, or down to 1/1.6
const COOLDOWN_MS = 5 * 60 * 1000;

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const CRON_SECRET = Deno.env.get("CRON_SECRET") ?? "";

type FileItem = { name: string; price: number };
type Skipped = { ingredient: string; reason: "not_in_file" | "big_change" | "bad_price"; old_cents?: number; new_cents?: number };

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

function sameSecret(a: string, b: string) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const tag = (block: string, name: string) => {
  const m = block.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`, "i"));
  return m ? m[1].trim() : "";
};

async function readPriceFile(): Promise<{ fileName: string; items: Map<string, FileItem> }> {
  const list = await fetch(LIST_URL);
  if (!list.ok) throw new Error(`Shufersal file list answered ${list.status}`);
  const html = await list.text();
  const m = html.match(/https:\/\/pricesprodpublic\.blob\.core\.windows\.net\/pricefull\/[^"'\s<>]+/);
  if (!m) throw new Error("No full price file listed for the store");
  const link = m[0].replace(/&amp;/g, "&");
  const gz = await fetch(link);
  if (!gz.ok || !gz.body) throw new Error(`Price file download answered ${gz.status}`);
  const xml = await new Response(gz.body.pipeThrough(new DecompressionStream("gzip"))).text();
  const items = new Map<string, FileItem>();
  for (const block of xml.match(/<Item>[\s\S]*?<\/Item>/gi) ?? []) {
    const code = tag(block, "ItemCode");
    const price = Number(tag(block, "ItemPrice"));
    if (code && Number.isFinite(price)) items.set(code, { name: tag(block, "ItemName"), price });
  }
  if (items.size < 1000) throw new Error(`Price file looks incomplete (${items.size} items)`);
  return { fileName: link.split("?")[0].split("/").pop() ?? "", items };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json(405, { error: "POST only" });
  const body = await req.json().catch(() => ({}));

  // Who is asking
  let trigger: "weekly" | "button";
  if (sameSecret(req.headers.get("x-cron-secret") ?? "", CRON_SECRET)) {
    trigger = "weekly";
  } else {
    const auth = req.headers.get("Authorization");
    if (!auth) return json(401, { error: "Sign in first" });
    const asUser = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: auth } } });
    const { data: isAdmin } = await asUser.rpc("is_site_admin");
    if (isAdmin !== true) return json(403, { error: "Only the site's owner can refresh prices" });
    trigger = "button";
  }
  const applyBigChanges = trigger === "button" && body?.apply_big_changes === true;

  const db = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

  const { data: recent } = await db
    .from("price_refresh_runs")
    .select("id, started_at")
    .eq("status", "running")
    .gte("started_at", new Date(Date.now() - COOLDOWN_MS).toISOString())
    .limit(1);
  if (recent?.length) return json(409, { error: "A refresh is already running" });

  const { data: run, error: runError } = await db
    .from("price_refresh_runs").insert({ trigger }).select("id").single();
  if (runError) return json(500, { error: runError.message });

  try {
    const { fileName, items } = await readPriceFile();
    const { data: sources, error } = await db
      .from("ingredient_price_sources")
      .select("ingredient_id, item_code, units_per_item, ingredients(name, unit_price_cents)")
      .eq("enabled", true);
    if (error) throw new Error(error.message);

    let updated = 0, unchanged = 0;
    const skipped: Skipped[] = [];
    const now = new Date().toISOString();
    for (const s of sources ?? []) {
      const ing = s.ingredients as unknown as { name: string; unit_price_cents: number } | null;
      if (!ing) continue;
      const item = items.get(String(s.item_code).trim());
      if (!item) { skipped.push({ ingredient: ing.name, reason: "not_in_file" }); continue; }
      const newCents = Math.round((item.price * 100) / Number(s.units_per_item));
      const oldCents = ing.unit_price_cents;
      await db.from("ingredient_price_sources")
        .update({ item_name: item.name, last_item_price: item.price, last_seen_at: now })
        .eq("ingredient_id", s.ingredient_id);
      if (!(newCents > 0)) { skipped.push({ ingredient: ing.name, reason: "bad_price", old_cents: oldCents }); continue; }
      if (newCents === oldCents) { unchanged++; continue; }
      const big = oldCents > 0 && (newCents > oldCents * BIG_CHANGE || newCents * BIG_CHANGE < oldCents);
      if (big && !applyBigChanges) {
        skipped.push({ ingredient: ing.name, reason: "big_change", old_cents: oldCents, new_cents: newCents });
        continue;
      }
      const { error: upErr } = await db.from("ingredients")
        .update({ unit_price_cents: newCents, updated_at: now })
        .eq("id", s.ingredient_id);
      if (upErr) throw new Error(upErr.message);
      updated++;
    }

    const summary = { file_name: fileName, updated_count: updated, unchanged_count: unchanged, skipped };
    await db.from("price_refresh_runs")
      .update({ ...summary, status: "done", finished_at: new Date().toISOString() })
      .eq("id", run.id);
    return json(200, { trigger, ...summary });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    await db.from("price_refresh_runs")
      .update({ status: "failed", error: message, finished_at: new Date().toISOString() })
      .eq("id", run.id);
    return json(502, { error: message });
  }
});
