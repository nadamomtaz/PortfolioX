import { ArrowLeft, CheckCircle2, Clock, FileText, FolderOpen, XCircle } from "lucide-react";

function statusOf(repo) {
  if (repo.status === "queued") return { label: "Queued", tone: "muted" };
  if (repo.issuesCount > 0) {
    return { label: `${repo.issuesCount} to fix`, tone: "danger" };
  }
  return { label: "Clean", tone: "ok" };
}

const toneClass = {
  danger: "bg-danger/20 text-danger",
  muted: "bg-content/10 text-muted",
  ok: "bg-accent/20 text-accent",
};

const VITALITY_ITEMS = [
  { label: "Clear title & 1-line hook", sub: "Project purpose & overview", passed: true },
  { label: "Tech stack breakdown", sub: "Core frameworks, DB & tooling", passed: true },
  { label: "Quickstart instructions", sub: "Missing setup or run steps", passed: false },
  { label: "Architecture & endpoints", sub: "No flow or usage examples", passed: false },
  { label: "Live demo or preview", sub: "Recruiters bounce without proof", passed: false },
];

export default function RepoSidebar({ repos = [], activeId, onSelect, onSwitchRepo }) {
  const passedCount = VITALITY_ITEMS.filter((item) => item.passed).length;

  return (
    <aside className="flex min-h-0 flex-col gap-4">
      <div className="flex items-center justify-between font-mono text-xs uppercase tracking-wider text-muted">
        <span>Target Repositories</span>
        <span className="text-content">{repos.length} Active</span>
      </div>

      <div className="flex flex-col gap-2 overflow-y-auto">
        {repos.map((repo) => {
          const active = String(repo.id) === String(activeId);
          const Icon = repo.kind === "profile" ? FileText : FolderOpen;
          const s = statusOf(repo);
          return (
            <button
              key={repo.id}
              type="button"
              onClick={() => onSelect(repo.id)}
              className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${
                active
                  ? "border-primary bg-primary/10"
                  : "border-line bg-card hover:border-primary/50"
              }`}
            >
              <Icon size={18} className={active ? "text-primary" : "text-muted"} />
              <span className="flex-1 truncate text-sm font-medium">{repo.name}</span>
              <span
                className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${toneClass[s.tone]}`}
              >
                {s.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* README Vitality */}
      <div className="space-y-3 rounded-2xl border border-line bg-card p-4">
        <div className="flex items-center justify-between">
          <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-content">
            README Vitality
          </h4>
          <span className="font-mono text-xs font-semibold text-accent">
            {passedCount}/{VITALITY_ITEMS.length} Passed
          </span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-main">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${(passedCount / VITALITY_ITEMS.length) * 100}%` }}
          />
        </div>

        <ul className="space-y-2.5 pt-1 text-xs">
          {VITALITY_ITEMS.map((item) => (
            <li key={item.label} className="flex items-start gap-2.5">
              {item.passed ? (
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-primary" />
              ) : (
                <XCircle size={15} className="mt-0.5 shrink-0 text-danger" />
              )}
              <div className="min-w-0">
                <p className="font-medium text-content">{item.label}</p>
                <p className="text-[11px] text-muted">{item.sub}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* 10-Second Test */}
      <div className="mt-auto flex gap-4 rounded-2xl border border-line bg-card p-5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-main text-accent">
          <Clock size={20} />
        </div>
        <div>
          <h4 className="font-serif text-lg font-semibold">10-Second Test</h4>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Hiring managers spend 10-15s scanning repos. Lead with immediate intent.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onSwitchRepo}
        className="flex items-center gap-2 text-sm text-muted transition hover:text-content"
      >
        <ArrowLeft size={14} /> Switch or connect repository
      </button>
    </aside>
  );
}