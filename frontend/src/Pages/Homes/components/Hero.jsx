import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <div>
      <span className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-muted">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        For developers
      </span>

      <h1 className="mt-8 text-5xl font-medium leading-[1.05] tracking-tight text-content md:text-6xl">
        Turn your projects into a professional{" "}
        <span className="rounded-md bg-highlight px-2 font-serif italic text-white">
          story
        </span>{" "}
        worth telling.
      </h1>

      <p className="mt-6 max-w-md text-lg text-muted">
        Build your portfolio and improve your GitHub presence with AI-powered
        tools.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          to="/register"
          className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-white shadow-lg shadow-primary/40 transition hover:opacity-90"
        >
          Build my portfolio →
        </Link>
        <Link
          to="/login"
          className="rounded-full border border-line bg-card px-6 py-3 text-sm font-medium text-content transition hover:border-primary"
        >
          I have an account
        </Link>
      </div>

      <p className="mt-5 text-xs text-muted">
        🔒 Public data only. We never change your GitHub.
      </p>
    </div>
  );
}