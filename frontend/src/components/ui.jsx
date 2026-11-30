import { STATUS_LABELS } from "../lib/format";

export function PageHeader({ title, children }) {
  return (
    <div className="border-b-2 border-ink bg-paper">
      <div className="mx-auto max-w-6xl px-4 pb-8 pt-12 sm:px-6">
        <h1 className="display max-w-4xl text-4xl text-ink sm:text-5xl">{title}</h1>
        {children && <div className="mt-4 max-w-2xl text-ink/75">{children}</div>}
      </div>
    </div>
  );
}

export function Card({ className = "", children }) {
  return <div className={`border border-rule bg-paper p-6 ${className}`}>{children}</div>;
}

export function StatusBadge({ status }) {
  const s = STATUS_LABELS[status];
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-bold ${s.className}`}>
      <span className={`h-2.5 w-2.5 ${s.dot}`} />
      {s.text}
    </span>
  );
}

export function Alert({ type = "info", children }) {
  const styles = {
    info: "border-brand-700 text-brand-900",
    success: "border-emerald-700 text-emerald-900",
    error: "border-red-700 text-red-800",
    warning: "border-accent-500 text-ink",
  };
  return <div className={`border-l-4 bg-paper px-4 py-3 text-[15px] ${styles[type]}`}>{children}</div>;
}

export function Spinner({ label = "Duke u ngarkuar…" }) {
  return (
    <div className="flex items-center gap-3 py-10 text-ink/60" role="status">
      <span className="h-4 w-4 animate-spin border-2 border-brand-200 border-t-brand-700" />
      {label}
    </div>
  );
}

export function Button({ variant = "primary", className = "", ...props }) {
  const styles = {
    primary: "bg-brand-700 text-white hover:bg-brand-900",
    accent: "bg-accent-400 text-ink hover:bg-accent-500",
    outline: "border-2 border-ink bg-paper text-ink hover:bg-desk",
    danger: "border-2 border-red-700 bg-paper text-red-700 hover:bg-red-50",
  };
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-[3px] px-5 py-2.5 text-[15px] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
    />
  );
}

export function TxLink({ hash, url }) {
  if (!hash) return null;
  const short = `${hash.slice(0, 10)}…${hash.slice(-8)}`;
  return url ? (
    <a href={url} target="_blank" rel="noreferrer" className="font-mono text-sm text-brand-700 underline">
      {short}
    </a>
  ) : (
    <span className="font-mono text-sm">{short}</span>
  );
}

export const inputClass =
  "w-full rounded-[3px] border-2 border-rule bg-paper px-3 py-2.5 text-[15px] outline-none focus:border-brand-700";

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[15px] font-bold">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-sm text-ink/60">{hint}</span>}
    </label>
  );
}
