// Shown at once while a page loads, so a tap never looks like nothing happened.
export default function Loading() {
  return (
    <div className="animate-pulse" aria-busy="true">
      <div className="mb-2 h-8 w-40 rounded-lg bg-stone-200" />
      <div className="mb-5 h-4 w-24 rounded bg-stone-200" />
      <div className="mb-4 h-12 w-full rounded-full bg-stone-200" />
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <li key={i} className="card overflow-hidden">
            <div className="aspect-square w-full bg-stone-200 sm:aspect-[4/3]" />
            <div className="space-y-2 p-3 sm:p-4">
              <div className="h-4 w-3/4 rounded bg-stone-200" />
              <div className="h-3 w-1/2 rounded bg-stone-200" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
