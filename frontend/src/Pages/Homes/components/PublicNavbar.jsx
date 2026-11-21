// Pages/Homes/components/PublicNavbar.jsx
import { Link } from "react-router-dom";

export default function PublicNavbar({ children }) {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-main">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="text-lg font-semibold text-content">
          Portfolio<span className="text-primary">X</span>
        </Link>

        <div className="flex items-center gap-5 text-sm">
          {children ?? (
            <>
              <Link to="/login" className="text-content transition hover:text-muted">
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-primary px-4 py-2 font-medium text-white shadow-lg shadow-primary/30 transition hover:opacity-90"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}