import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';

export function Brand() {
  return (
    <span className="font-display text-2xl font-extrabold tracking-tight">
      Ping<span className="bg-mark px-1 text-[#16161f]">Nest</span>
    </span>
  );
}

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <section className="w-full max-w-sm space-y-5 rounded-md border-2 border-ink bg-card p-7 shadow-[6px_6px_0_var(--color-ink)]">
        <Brand />
        <h1 className="font-display text-xl font-semibold">{title}</h1>
        {children}
      </section>
    </main>
  );
}

export const inputClass =
  'w-full rounded-md border border-line bg-card px-3 py-2 outline-none focus:border-accent focus:ring-2 focus:ring-accent/30';

export function Field({
  label,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block space-y-1 text-sm font-medium">
      <span>{label}</span>
      <input required className={inputClass} {...props} />
    </label>
  );
}

export function Button(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className="w-full rounded-md bg-accent px-3 py-2 font-semibold text-accent-ink hover:brightness-110 disabled:opacity-50"
      {...props}
    />
  );
}

export function LinkButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className="text-sm text-muted underline underline-offset-4 hover:text-ink"
      {...props}
    />
  );
}

export function ErrorText({ children }: { children: ReactNode }) {
  return children ? (
    <p role="alert" className="text-sm text-danger">
      {children}
    </p>
  ) : null;
}
