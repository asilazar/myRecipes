import { getSettings } from "@/lib/settings";
import { currencySymbol } from "@/lib/ingredients";
import { updateSettings } from "./actions";
import { connection } from "next/server";
import { getLang } from "@/lib/lang";
import { LANGS, t } from "@/lib/i18n";
import { setLanguage, setUnits } from "../lang-actions";
import { getUnits } from "@/lib/units";
import { UNIT_SYSTEMS } from "@/lib/scale";
import { isSiteAdmin } from "@/lib/auth";
import { formatMoney } from "@/lib/ingredients";

const CURRENCIES = ["ILS", "USD", "EUR", "GBP"];

export default async function SettingsPage() {
  // Read the database on every visit, so changes made outside the site show up.
  await connection();
  const [lang, units] = await Promise.all([getLang(), getUnits()]);
  const tr = t(lang);
  const unitNames = { original: tr.unitOriginal, metric: tr.unitMetric, us: tr.unitUs };
  const [settings, canEdit] = await Promise.all([getSettings(), isSiteAdmin()]);
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">{tr.settingsTitle}</h1>

      <section className="mb-8 max-w-lg">
        <h2 className="block text-sm font-medium mb-1">{tr.language}</h2>
        <div className="flex gap-2">
          {LANGS.map((l) => (
            <form key={l} action={setLanguage}>
              <input type="hidden" name="lang" value={l} />
              <button
                type="submit"
                lang={l}
                aria-pressed={l === lang}
                className={`chip ${
                  l === lang
                    ? "bg-brand-600 text-white"
                    : "bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-100"
                }`}
              >
                {l === "he" ? "עברית" : "English"}
              </button>
            </form>
          ))}
        </div>
        <p className="text-xs text-stone-500 mt-1">{tr.languageHelp}</p>
      </section>

      <section className="mb-8 max-w-lg">
        <h2 className="block text-sm font-medium mb-1">{tr.unitsLabel}</h2>
        <div className="flex flex-wrap gap-2">
          {UNIT_SYSTEMS.map((u) => (
            <form key={u} action={setUnits}>
              <input type="hidden" name="units" value={u} />
              <button
                type="submit"
                aria-pressed={u === units}
                className={`chip ${
                  u === units
                    ? "bg-brand-600 text-white"
                    : "bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-100"
                }`}
              >
                {unitNames[u]}
              </button>
            </form>
          ))}
        </div>
        <p className="text-xs text-stone-500 mt-1">{tr.unitsHelp}</p>
      </section>
      {!canEdit ? (
        <section className="max-w-lg space-y-2 text-sm">
          <p>
            <span className="font-medium">{tr.currency}:</span> {currencySymbol(settings.currency)} {settings.currency}
          </p>
          <p>
            <span className="font-medium">{tr.hourlyRate(currencySymbol(settings.currency))}:</span>{" "}
            {formatMoney(settings.hourly_rate_cents, settings.currency)}
          </p>
          <p className="text-xs text-stone-500">{tr.onlyAdminCanEditPrices}</p>
        </section>
      ) : (
      <form action={updateSettings} className="space-y-5 max-w-lg">
        <label className="block">
          <span className="block text-sm font-medium mb-1">{tr.currency}</span>
          <select
            name="currency"
            defaultValue={settings.currency}
            className="input"
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {currencySymbol(c)} {c}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="block text-sm font-medium mb-1">
            {tr.hourlyRate(currencySymbol(settings.currency))}
          </span>
          <input
            name="hourly_rate"
            type="number"
            step="0.01"
            min="0"
            defaultValue={(settings.hourly_rate_cents / 100).toFixed(2)}
            className="input"
          />
          <p className="text-xs text-stone-500 mt-1">
            {tr.hourlyRateHelp}
          </p>
        </label>

        <button
          type="submit"
          className="btn-primary"
        >
          {tr.saveSettings}
        </button>
      </form>
      )}
    </div>
  );
}
