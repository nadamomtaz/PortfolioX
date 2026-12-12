import { Link, useLocation } from "react-router-dom";

export default function ComingSoon() {
  const { pathname } = useLocation();

  return (
    <div className="grid min-h-screen place-items-center bg-main px-4 text-center font-sans text-content">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-accent">
          PortfolioX
        </p>
        <h1 className="mt-3 font-serif text-4xl">This page is not available yet</h1>
        <p className="mt-2 font-mono text-sm text-muted">{pathname}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/dashboard"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:brightness-110"
          >
            Go to dashboard
          </Link>
          <Link
            to="/"
            className="rounded-lg border border-line px-4 py-2 text-sm text-muted hover:text-content"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}