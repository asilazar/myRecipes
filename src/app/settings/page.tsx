import { getSettings } from "@/lib/settings";
import { currencySymbol } from "@/lib/ingredients";
import { updateSettings } from "./actions";
import { connection } from "next/server";

const CURRENCIES = ["ILS", "USD", "EUR", "GBP"];

export default async function SettingsPage() {
  // Read the database on every visit, so changes made outside the site show up.
  await connection();
  const settings = await getSettings();
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-6">Settings</h1>
      <form action={updateSettings} className="space-y-5 max-w-lg">
        <label className="block">
          <span className="block text-sm font-medium mb-1">Currency</span>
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
            My hourly rate ({currencySymbol(settings.currency)} per hour)
          </span>
          <input
            name="hourly_rate"
            type="number"
            step="0.01"
            min="0"
            defaultValue={(settings.hourly_rate_cents / 100).toFixed(2)}
            className="input"
          />
          <p className="text-xs text-neutral-500 mt-1">
            Used to compute labor cost: cook time × hourly rate.
          </p>
        </label>

        <button
          type="submit"
          className="rounded-md bg-neutral-900 text-white px-5 py-2 text-sm hover:bg-neutral-700"
        >
          Save settings
        </button>
      </form>
    </div>
  );
}
