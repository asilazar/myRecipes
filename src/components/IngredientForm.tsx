import { UNIT_OPTIONS, type Ingredient } from "@/lib/ingredients";
import { t, unitLabel, type Lang } from "@/lib/i18n";

type Props = {
  action: (formData: FormData) => void | Promise<void>;
  initial?: Ingredient;
  submitLabel: string;
  currencySymbol: string;
  lang: Lang;
};

export default function IngredientForm({
  action,
  initial,
  submitLabel,
  currencySymbol,
  lang,
}: Props) {
  const tr = t(lang);
  return (
    <form action={action} className="space-y-5 max-w-lg">
      <label className="block">
        <span className="block text-sm font-medium mb-1">
          {tr.name} <span className="text-red-600">*</span>
        </span>
        <input
          name="name"
          required
          defaultValue={initial?.name ?? ""}
          className="input"
          dir="ltr"
          placeholder={tr.namePlaceholder}
        />
      </label>

      <label className="block">
        <span className="block text-sm font-medium mb-1">{tr.nameHe}</span>
        <input
          name="name_he"
          defaultValue={initial?.name_he ?? ""}
          className="input"
          dir="rtl"
          lang="he"
          placeholder={tr.nameHePlaceholder}
        />
      </label>

      <div className="grid grid-cols-2 gap-4">
        <label className="block">
          <span className="block text-sm font-medium mb-1">{tr.unit}</span>
          <select
            name="unit"
            defaultValue={initial?.unit ?? "g"}
            className="input"
          >
            {UNIT_OPTIONS.map((u) => (
              <option key={u} value={u}>{unitLabel(u, lang)}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="block text-sm font-medium mb-1">
            {tr.pricePerUnitWithSymbol(currencySymbol)}
          </span>
          <input
            name="unit_price"
            type="number"
            step="0.01"
            min="0"
            defaultValue={
              initial ? (initial.unit_price_cents / 100).toFixed(2) : ""
            }
            className="input"
            placeholder="0.00"
          />
        </label>
      </div>

      <label className="block">
        <span className="block text-sm font-medium mb-1">{tr.notes}</span>
        <textarea
          name="notes"
          rows={3}
          defaultValue={initial?.notes ?? ""}
          className="input"
          dir="auto"
          placeholder={tr.notesPlaceholder}
        />
      </label>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          className="rounded-md bg-neutral-900 text-white px-5 py-2 text-sm hover:bg-neutral-700"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
