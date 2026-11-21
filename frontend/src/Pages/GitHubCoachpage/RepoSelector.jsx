import RepoRow from "./RepoRow";

export default function RepoSelector({
  repos, selected, onToggle, onSubmit, loading, submitting, error, waitingForLink,
}) {
  const count = selected.size;

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-card">
      <h2 className="px-8 py-6 font-semibold">What should the coach review?</h2>

      {/* البروفايل دايمًا متضمّن */}
      <div className="flex items-center gap-4 border-t border-line bg-primary/5 px-6 py-4">
        <input type="checkbox" checked disabled className="h-5 w-5 accent-primary" />
        <span className="flex-1 font-semibold">Profile: name, bio, avatar, links, profile README</span>
        <span className="text-sm text-muted">Always included</span>
      </div>

      {/* الحالات: انتظار لينك / تحميل / فاضي / ريبوهات */}
      {waitingForLink ? (
        <p className="border-t border-line px-8 py-8 text-sm text-muted">
          Paste a GitHub link and press Load to see the repositories.
        </p>
      ) : loading ? (
        <ul>
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="h-[65px] animate-pulse border-t border-line bg-content/5" />
          ))}
        </ul>
      ) : repos.length === 0 ? (
        <p className="border-t border-line px-8 py-8 text-sm text-muted">No public repositories found.</p>
      ) : (
        repos.map((repo) => (
          <RepoRow key={repo.id} repo={repo} checked={selected.has(repo.id)} onToggle={onToggle} />
        ))
      )}

      {/* الفوتر */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-8 py-5">
        <div>
          <p className="text-muted">
            Profile + {count} {count === 1 ? "repository" : "repositories"} selected
          </p>
          {error && <p className="mt-1 text-sm text-warning">{error}</p>}
        </div>

        <button
          type="button"
          onClick={onSubmit}
          disabled={loading || submitting || waitingForLink}
          className="flex items-center gap-3 rounded-full bg-primary px-8 py-3.5 font-medium text-white shadow-lg shadow-primary/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Starting…" : "Start review"}
          {!submitting && <span aria-hidden>→</span>}
        </button>
      </div>
    </section>
  );
}