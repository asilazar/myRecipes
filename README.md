# myRecipes

Personal recipe collection. Next.js + Supabase, deployed to Vercel.

## Features

- Add, edit, delete recipes
- Fields: title, servings, cook time, tags, ingredients, instructions, photo, favorite
- Full-text search across title/ingredients/instructions
- Filter by tag or favorites
- Photo upload to Supabase Storage

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Requires `.env.local` (already created from the Supabase project):

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

## Deploy to Vercel

1. Push this repo to GitHub.
2. In Vercel, **Add New → Project** and import the repo.
3. In the import screen, add both env vars from `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy. No build command overrides needed.

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind
- Supabase: Postgres for recipes, Storage bucket `recipe-photos`
- Row-level security is permissive for now (single-user). Tighten when adding auth.

## Database

Schema lives in Supabase project `myrecipes` (ref `ahfsrzrpbridnlqwosda`):

- `recipes` table with `id, title, ingredients, instructions, servings, cook_time_minutes, tags[], photo_path, is_favorite, created_at, updated_at`
- `recipe-photos` storage bucket (public read)

## Next steps when needed

- Add Supabase Auth (email/password or magic link), then scope RLS to `auth.uid()`.
- Add import from URL (paste a recipe link, parse ingredients/instructions).
- Add print-friendly recipe view.
