import Link from "next/link";
import Icon from "./Icon";

// Shown in place of a form when the visitor has to sign in first.
export default function SignInPrompt({
  title,
  help,
  button,
  next,
  legal,
}: {
  title: string;
  help: string;
  button: string;
  next: string;
  // Short note with links to the terms and privacy policy, shown under the button.
  legal?: { before: string; terms: string; and: string; privacy: string };
}) {
  return (
    <div className="card mx-auto max-w-md p-6 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
        <Icon name="chef" className="h-6 w-6" />
      </span>
      <h1 className="mt-4 text-xl font-semibold">{title}</h1>
      <p className="mt-2 text-sm text-stone-600">{help}</p>
      <a href={`/auth/login?next=${encodeURIComponent(next)}`} className="btn-primary mt-5">
        {button}
      </a>
      {legal && (
        <p className="mt-4 text-xs text-stone-500">
          {legal.before}
          <Link href="/terms" className="underline">
            {legal.terms}
          </Link>
          {legal.and}
          <Link href="/privacy" className="underline">
            {legal.privacy}
          </Link>
          .
        </p>
      )}
    </div>
  );
}
