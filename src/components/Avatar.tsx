// A person's round picture, or their first letter when they have none.
export default function Avatar({
  name,
  url,
  className = "h-8 w-8 text-sm",
}: {
  name: string | null | undefined;
  url: string | null | undefined;
  className?: string;
}) {
  const letter = (name ?? "").trim().charAt(0).toUpperCase() || "?";
  if (url) {
    return (
      // Google pictures come from many hosts, so a plain img is simpler than next/image here.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={url}
        alt=""
        referrerPolicy="no-referrer"
        className={`shrink-0 rounded-full object-cover ring-1 ring-stone-200 ${className}`}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-medium text-brand-700 ${className}`}
    >
      {letter}
    </span>
  );
}
