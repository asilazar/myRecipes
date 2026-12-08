import type { Recipe } from "@/lib/recipes";
import type { Ingredient, RecipeIngredient } from "@/lib/ingredients";
import CostedItemsEditor from "./CostedItemsEditor";

type Props = {
  action: (formData: FormData) => void | Promise<void>;
  initial?: Recipe;
  initialRecipeIngredients?: RecipeIngredient[];
  ingredients: Ingredient[];
  submitLabel: string;
};

export default function RecipeForm({
  action,
  initial,
  initialRecipeIngredients,
  ingredients,
  submitLabel,
}: Props) {
  return (
    <form action={action} className="space-y-5 max-w-2xl">
      <Field label="Title" required>
        <input
          name="title"
          required
          defaultValue={initial?.title ?? ""}
          className="input"
          placeholder="e.g. Shakshuka"
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Servings">
          <input
            name="servings"
            type="number"
            min={1}
            defaultValue={initial?.servings ?? ""}
            className="input"
          />
        </Field>
        <Field label="Cook time (minutes)">
          <input
            name="cook_time_minutes"
            type="number"
            min={1}
            defaultValue={initial?.cook_time_minutes ?? ""}
            className="input"
          />
        </Field>
      </div>

      <Field label="Tags (comma-separated)">
        <input
          name="tags"
          defaultValue={initial?.tags.join(", ") ?? ""}
          className="input"
          placeholder="breakfast, vegetarian, quick"
        />
      </Field>

      <Field label="Ingredients (free text)">
        <textarea
          name="ingredients"
          rows={8}
          defaultValue={initial?.ingredients ?? ""}
          className="input font-mono text-sm"
          placeholder={"2 eggs\n1 onion, diced\n..."}
        />
      </Field>

      <div>
        <span className="block text-sm font-medium mb-2">
          Costed ingredients (for price calculation)
        </span>
        <CostedItemsEditor
          ingredients={ingredients}
          initial={initialRecipeIngredients}
        />
      </div>

      <Field label="Instructions">
        <textarea
          name="instructions"
          rows={10}
          defaultValue={initial?.instructions ?? ""}
          className="input"
          placeholder="Step 1..."
        />
      </Field>

      <Field label="Photo">
        <input
          name="photo"
          type="file"
          accept="image/*"
          className="block text-sm"
        />
        {initial?.photo_path && (
          <p className="text-xs text-neutral-500 mt-1">
            Uploading a new photo will replace the existing one.
          </p>
        )}
      </Field>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="is_favorite"
          defaultChecked={initial?.is_favorite ?? false}
        />
        Mark as favorite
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

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-medium mb-1">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </span>
      {children}
    </label>
  );
}
