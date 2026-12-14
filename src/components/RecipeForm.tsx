import type { Recipe } from "@/lib/recipes";
import type { Ingredient, RecipeIngredient } from "@/lib/ingredients";
import CostedItemsEditor from "./CostedItemsEditor";
import { t, type Lang } from "@/lib/i18n";

type Props = {
  action: (formData: FormData) => void | Promise<void>;
  initial?: Recipe;
  initialRecipeIngredients?: RecipeIngredient[];
  ingredients: Ingredient[];
  submitLabel: string;
  lang: Lang;
};

export default function RecipeForm({
  action,
  initial,
  initialRecipeIngredients,
  ingredients,
  submitLabel,
  lang,
}: Props) {
  const tr = t(lang);
  return (
    <form action={action} className="space-y-5 max-w-2xl">
      <Field label={tr.title} required>
        <input
          name="title"
          required
          defaultValue={initial?.title ?? ""}
          className="input"
          dir="auto"
          placeholder={tr.titlePlaceholder}
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label={tr.servings}>
          <input
            name="servings"
            type="number"
            min={1}
            defaultValue={initial?.servings ?? ""}
            className="input"
          />
        </Field>
        <Field label={tr.cookTime}>
          <input
            name="cook_time_minutes"
            type="number"
            min={1}
            defaultValue={initial?.cook_time_minutes ?? ""}
            className="input"
          />
        </Field>
      </div>

      <Field label={tr.tags}>
        <input
          name="tags"
          defaultValue={initial?.tags.join(", ") ?? ""}
          className="input"
          dir="auto"
          placeholder={tr.tagsPlaceholder}
        />
      </Field>

      <Field label={tr.ingredientsFreeText}>
        <textarea
          name="ingredients"
          rows={8}
          defaultValue={initial?.ingredients ?? ""}
          className="input font-mono text-sm"
          dir="auto"
          placeholder={tr.ingredientsPlaceholder}
        />
      </Field>

      <div>
        <span className="block text-sm font-medium mb-2">
          {tr.costedIngredients}
        </span>
        <CostedItemsEditor
          ingredients={ingredients}
          initial={initialRecipeIngredients}
          lang={lang}
        />
      </div>

      <Field label={tr.instructions}>
        <textarea
          name="instructions"
          rows={10}
          defaultValue={initial?.instructions ?? ""}
          className="input"
          dir="auto"
          placeholder={tr.instructionsPlaceholder}
        />
      </Field>

      <Field label={tr.photo}>
        <input
          name="photo"
          type="file"
          accept="image/*"
          className="block text-sm"
        />
        {initial?.photo_path && (
          <p className="text-xs text-neutral-500 mt-1">
            {tr.photoReplaceNote}
          </p>
        )}
      </Field>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="is_favorite"
          defaultChecked={initial?.is_favorite ?? false}
        />
        {tr.markFavorite}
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
