import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import useCurrentUser from "../../hooks/useCurrentUser";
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

// الـ navbar ده بيجيب بيانات المستخدم بنفسه، فالصفحات التلاتة بتبان زي بعض
export default function DashboardNavbar({ onDownload, onPublish, fluid = false }) {
  const navigate = useNavigate();
  const current = useCurrentUser();
  const [menuOpen, setMenuOpen] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const menuRef = useRef(null);

  const user = current || { name: "Account", handle: "account", email: "", avatar: "" };
  const credits = current?.credits || { left: 5, total: 5 };

  const initials =
    user.name
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .filter(Boolean)
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  // لو الصورة اتغيرت نحاول تاني
  useEffect(() => setImgFailed(false), [user.avatar]);

  // نقفل القائمة لما نضغط برّه أو نضغط Esc
  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-main/80 font-serif backdrop-blur">
      <div className={`mx-auto flex items-center gap-4 px-6 py-3 ${fluid ? "" : "max-w-7xl"}`}>
        {/* اللوجو + اللينكات */}
        <Link to="/dashboard" className="shrink-0 font-serif text-xl font-semibold">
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
        <div className="ml-auto flex shrink-0 items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-xs lg:flex">
            <UserCircleIcon className="text-accent" />
            <span className="whitespace-nowrap">{user.name}</span>
            <span className="whitespace-nowrap text-muted">@{user.handle}</span>
          </div>

          <div className="hidden items-center gap-2 whitespace-nowrap rounded-full border border-line bg-card px-4 py-2 font-mono text-xs font-semibold sm:flex">
            <span className="h-2 w-2 rounded-full bg-accent" />
            <span>
              {credits.left}/{credits.total} Credits Available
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

          {/* صورة الحساب + القائمة */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="flex items-center gap-1.5 text-muted transition hover:text-content"
              aria-label="Account menu"
              aria-expanded={menuOpen}
            >
              {user.avatar && !imgFailed ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-9 w-9 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/20 text-xs font-semibold text-primary">
                  {initials}
                </span>
              )}
              <ChevronDownIcon width={12} height={12} />
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-full z-30 mt-2 w-60 rounded-xl border border-line bg-card p-3 font-sans text-xs shadow-xl">
                <p className="truncate font-medium text-content">{user.name}</p>
                {user.email && <p className="mt-0.5 truncate text-muted">{user.email}</p>}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-3 w-full rounded-lg border border-line bg-main px-3 py-2 text-left font-medium text-red-400 transition hover:border-red-400/50"
                >
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}