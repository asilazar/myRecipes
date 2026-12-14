import Icon from "./Icon";

// Shown in place of a form when the visitor has to sign in first.
export default function SignInPrompt({
  title,
  help,
  button,
  next,
}: {
  title: string;
  help: string;
  button: string;
  next: string;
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
    </div>
  );
}
