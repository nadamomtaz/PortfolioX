import { Link } from "react-router-dom";
import { ArrowIcon } from "./icons";

// الهيكل المشترك للكاردين. children = الجزء اللي في النص (القائمة / البريفيو)
export default function ToolCard({
  icon,
  label,
  subtitle,
  badge,
  title,
  to,
  description,
  children,
  cta,
  highlight = false,
}) {
  return (
    <article className="flex flex-col rounded-3xl border border-line bg-card p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-content/5 text-accent">
            {icon}
          </span>
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest">{label}</p>
            <p className="text-sm text-accent">{subtitle}</p>
          </div>
        </div>
        {badge}
      </div>

      <h2 className="mt-8 font-serif text-4xl leading-tight">
        <Link to={to} className="transition hover:text-primary">
          {title}
        </Link>
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-muted">{description}</p>

      <div className="mt-8 flex-1">{children}</div>

      <Link
        to={to}
        className={`mt-8 flex items-center justify-center gap-2 rounded-xl px-6 py-4 font-medium transition ${
          highlight
            ? "bg-primary text-white shadow-lg shadow-primary/30 hover:brightness-110"
            : "bg-content/5 text-primary hover:bg-content/10"
        }`}
      >
        {cta} <ArrowIcon />
      </Link>
    </article>
  );
}