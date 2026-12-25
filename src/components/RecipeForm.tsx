import type { Recipe } from "@/lib/recipes";
import type { Ingredient, RecipeIngredient } from "@/lib/ingredients";
import CostedItemsEditor from "./CostedItemsEditor";
import PhotoInput from "./PhotoInput";
import { t, type Lang } from "@/lib/i18n";
import { CATEGORIES } from "@/lib/categories";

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
  // The form edits the text of the language the site is in. The other
  // language's text rides along in hidden fields so it is kept.
  const he = lang === "he";
  const sfx = he ? "_he" : "";
  const otherSfx = he ? "" : "_he";
  const HE_FIELD = {
    title: "title_he",
    ingredients: "ingredients_he",
    instructions: "instructions_he",
    notes: "notes_he",
  } as const;
  const text = (field: keyof typeof HE_FIELD, hebrew: boolean) =>
    (hebrew ? initial?.[HE_FIELD[field]] : initial?.[field]) ?? "";
  const tagsText = (hebrew: boolean) =>
    ((hebrew ? initial?.tags_he : initial?.tags) ?? []).join(", ");
  return (
    <form action={action} className="space-y-5 max-w-2xl">
      <p className="rounded-2xl bg-brand-50 px-4 py-3 text-sm text-brand-700">
        {tr.editingLanguageNote}
      </p>
      <input type="hidden" name={`title${otherSfx}`} defaultValue={text("title", !he)} />
      <input type="hidden" name={`ingredients${otherSfx}`} defaultValue={text("ingredients", !he)} />
      <input type="hidden" name={`instructions${otherSfx}`} defaultValue={text("instructions", !he)} />
      <input type="hidden" name={`notes${otherSfx}`} defaultValue={text("notes", !he)} />
      <input type="hidden" name={`tags${otherSfx}`} defaultValue={tagsText(!he)} />

      <Field label={tr.title} required={!initial}>
        <input
          name={`title${sfx}`}
          required={!initial}
          defaultValue={text("title", he)}
          className="input"
          dir="auto"
          placeholder={initial ? text("title", !he) || tr.titlePlaceholder : tr.titlePlaceholder}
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
          name={`tags${sfx}`}
          defaultValue={tagsText(he)}
          className="input"
          dir="auto"
          placeholder={tr.tagsPlaceholder}
        />
      </Field>

      <Field label={tr.ingredientsFreeText}>
        <textarea
          name={`ingredients${sfx}`}
          rows={8}
          defaultValue={text("ingredients", he)}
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
          name={`instructions${sfx}`}
          rows={10}
          defaultValue={text("instructions", he)}
          className="input"
          dir="auto"
          placeholder={tr.instructionsPlaceholder}
        />
        <p className="mt-1 text-xs text-stone-600">{tr.sectionsHint}</p>
      </Field>

      <Field label={tr.notesLabel}>
        <textarea
          name={`notes${sfx}`}
          rows={6}
          defaultValue={text("notes", he)}
          className="input"
          dir="auto"
          placeholder={tr.recipeNotesPlaceholder}
        />
      </Field>

      <Field label={tr.category}>
        <select name="category" defaultValue={initial?.category ?? ""} className="input">
          <option value="">{tr.noCategory}</option>
          {CATEGORIES.map((c) => (
            <option key={c.key} value={c.key}>
              {he ? c.he : c.en}
            </option>
          ))}
        </select>
      </Field>

      <Field label={tr.photo}>
        <PhotoInput name="photo" busyLabel={tr.photoPreparing} />
        {initial?.photo_path && (
          <p className="text-xs text-stone-600 mt-1">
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
          className="btn-primary"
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
