import { Link, NavLink } from "react-router-dom";
import { ChevronDownIcon, DownloadIcon, RocketIcon, UserCircleIcon } from "./icons";

const links = [
  { to: "/dashboard", label: "Dashboard", end: true },
  { to: "/github-coach", label: "GitHub Coach" },
  { to: "/portfolio-builder", label: "Portfolio Builder" },
];

const linkClass = ({ isActive }) =>
  `whitespace-nowrap rounded-lg px-4 py-2 text-sm transition ${
    isActive ? "bg-content/10 text-content" : "text-muted hover:text-content"
  }`;

export default function DashboardNavbar({ user, credits, onDownload, onPublish, onProfileClick, fluid = false }) {
  const displayName = user?.name || user?.fullName || "User";
  const displayHandle =
    user?.handle ||
    (user?.email ? user.email.split("@")[0] : displayName.toLowerCase().replace(/\s+/g, "-"));

  const initials = displayName
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .filter(Boolean)
    .join("")
    .slice(0, 2)
    .toUpperCase() || "U";

  const leftCredits = credits?.left ?? 5;
  const totalCredits = credits?.total ?? 5;

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-main/80 backdrop-blur">
      <div className={`mx-auto flex items-center gap-4 px-6 py-3 ${fluid ? "" : "max-w-7xl"}`}>
        {/* اللوجو + اللينكات */}
        <Link to="/dashboard" className="font-serif text-xl font-semibold">
          Portfolio<span className="text-primary">X</span>
        </Link>
        <span className="hidden h-6 w-px bg-line md:block" />

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        {/* اليمين */}
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-xs lg:flex">
            <UserCircleIcon className="text-accent" />
            <span className="whitespace-nowrap">{displayName}</span>
            <span className="whitespace-nowrap text-muted">@{displayHandle}</span>
          </div>

          <div className="hidden items-center gap-2 whitespace-nowrap rounded-full border border-line bg-card px-4 py-2 font-mono text-xs font-semibold sm:flex">
            <span className="h-2 w-2 rounded-full bg-accent" />
            <span>
              {leftCredits}/{totalCredits} Credits Available
            </span>
          </div>

          <button
            type="button"
            onClick={onDownload}
            className="hidden items-center gap-2 rounded-lg border border-line bg-card px-4 py-2 text-sm transition hover:border-primary sm:flex"
          >
            <DownloadIcon /> Download
          </button>

          <button
            type="button"
            onClick={onPublish}
            className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-primary/30 transition hover:brightness-110"
          >
            <RocketIcon /> Publish
          </button>

          <button
            type="button"
            onClick={onProfileClick}
            className="flex items-center gap-1.5 text-muted transition hover:text-content"
            aria-label="Account menu"
          >
            {user?.avatar ? (
              <img src={user.avatar} alt={displayName} className="h-9 w-9 rounded-full object-cover" />
            ) : (
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/20 text-xs font-semibold text-primary">
                {initials}
              </span>
            )}
            <ChevronDownIcon width={12} height={12} />
          </button>
        </div>
      </div>
    </header>
  );
}