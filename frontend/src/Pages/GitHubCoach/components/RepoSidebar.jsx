import { ArrowLeft, Clock, FileText, FolderOpen } from "lucide-react";

function statusOf(repo) {
  if (repo.status === "queued") return { label: "Queued", tone: "muted" };
  if (repo.issuesCount > 0) return { label: `${repo.issuesCount} to fix`, tone: "danger" };
  return { label: "Clean", tone: "ok" };
}

const toneClass = {
  danger: "bg-danger/20 text-danger",
  muted: "bg-content/10 text-muted",
  ok: "bg-accent/20 text-accent",
};

export default function RepoSidebar({ repos, activeId, onSelect, onSwitchRepo }) {
  return (
    <aside className="flex min-h-0 flex-col gap-4">
      <div className="flex items-center justify-between font-mono text-xs uppercase tracking-wider text-muted">
        <span>Target Repositories</span>
        <span className="text-content">{repos.length} Active</span>
      </div>

      <div className="flex flex-col gap-2 overflow-y-auto">
        {repos.map((repo) => {
          const active = repo.id === activeId;
          const Icon = repo.kind === "profile" ? FileText : FolderOpen;
          const s = statusOf(repo);
          return (
            <button
              key={repo.id}
              type="button"
              onClick={() => onSelect(repo.id)}
              className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${
                active ? "border-primary bg-primary/10" : "border-line bg-card hover:border-primary/50"
              }`}
            >
              <Icon size={18} className={active ? "text-primary" : "text-muted"} />
              <span className="flex-1 truncate text-sm font-medium">{repo.name}</span>
              <span className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${toneClass[s.tone]}`}>
                {s.label}
              </span>
            </button>
          );
        })}
      </div>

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