import { Link } from "react-router-dom";

export default function AuthNavbar({ text, linkLabel, to }) {
  return (
    <header className="flex items-center justify-between px-8 py-6 lg:px-12">
      <Link to="/" className="text-lg font-semibold tracking-tight text-content">
        Portfolio<span className="text-primary">X</span>
      </Link>

      <div className="flex items-center gap-3 text-xs">
        <span className="text-muted">{text}</span>
        <Link
          to={to}
          className="rounded-full border border-line bg-card px-4 py-2 font-medium text-content transition hover:border-primary"
        >
          {linkLabel}
        </Link>
      </div>
    </header>
  );
}