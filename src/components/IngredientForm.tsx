import { UNIT_OPTIONS, type Ingredient } from "@/lib/ingredients";

type Props = {
  action: (formData: FormData) => void | Promise<void>;
  initial?: Ingredient;
  submitLabel: string;
  currencySymbol: string;
};

export default function IngredientForm({ action, initial, submitLabel, currencySymbol }: Props) {
  return (
    <form action={action} className="space-y-5 max-w-lg">
      <label className="block">
        <span className="block text-sm font-medium mb-1">
          Name <span className="text-red-600">*</span>
        </span>
        <input
          name="name"
          required
          defaultValue={initial?.name ?? ""}
          className="input"
          placeholder="e.g. Flour"
        />
      </label>

      <div className="grid grid-cols-2 gap-4">
        <label className="block">
          <span className="block text-sm font-medium mb-1">Unit</span>
          <select
            name="unit"
            defaultValue={initial?.unit ?? "g"}
            className="input"
          >
            {UNIT_OPTIONS.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="block text-sm font-medium mb-1">
            Price per unit ({currencySymbol})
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
        <span className="block text-sm font-medium mb-1">Notes</span>
        <textarea
          name="notes"
          rows={3}
          defaultValue={initial?.notes ?? ""}
          className="input"
          placeholder="Brand, source, bulk pricing details…"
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
