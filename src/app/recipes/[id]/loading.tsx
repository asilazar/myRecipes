// Shown at once while a recipe loads: the photo area, the title and a few lines.
export default function Loading() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse" aria-busy="true">
      <div className="-mx-4 aspect-[4/3] bg-stone-200 md:mx-0 md:aspect-[21/9] md:rounded-3xl" />
      <div className="mt-6 h-8 w-2/3 rounded-lg bg-stone-200" />
      <div className="mt-3 h-4 w-1/3 rounded bg-stone-200" />
      <div className="mt-8 grid gap-6 md:grid-cols-[1fr_1.4fr]">
        <div className="card space-y-3 p-5">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-4 rounded bg-stone-200" />
          ))}
        </div>
        <div className="card space-y-3 p-5">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="h-4 rounded bg-stone-200" />
          ))}
        </div>
      </div>
    </div>
  );
}
