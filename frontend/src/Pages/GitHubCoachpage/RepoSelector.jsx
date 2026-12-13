import RepoRow from "./RepoRow";

export default function RepoSelector({
  repos = [],
  total = 0,
  hasMore = false,
  loadingMore = false,
  onLoadMore,
  hiddenSelected = 0,
  selected = new Set(),
  onToggle,
  onSelectBest,
  onSubmit,
  loading,
  submitting,
  error,
  waitingForLink,
}) {
  const count = selected?.size || 0;
  const left = Math.max(total - repos.length, 0);

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-card">
      <div className="flex flex-col justify-between gap-4 px-6 sm:px-8 py-6 md:flex-row md:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg sm:text-xl font-semibold">
              What should the coach review?
            </h2>
            <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-0.5 text-xs font-medium text-primary">
              Recommended: 2-4 repos
            </span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-muted">
            Focusing on your strongest work yields actionable recruiter insights rather than shallow stats.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onSelectBest && repos.length > 0 && (
            <button
              type="button"
              onClick={onSelectBest}
              className="rounded-xl border border-line bg-main/60 px-3.5 py-2 text-xs font-medium text-content transition hover:border-primary/60"
            >
              Select 3 Newest
            </button>
          )}
        </div>
      </div>

      {/* البروفايل دائماً متضمن */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-primary/5 px-6 sm:px-8 py-4">
        <div className="flex items-center gap-4">
          <input
            type="checkbox"
            checked
            disabled
            className="h-5 w-5 accent-primary"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-sm sm:text-base">
                Profile: name, bio, avatar, links, profile README
              </span>
              <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                Always Recommended
              </span>
            </div>
            <p className="mt-0.5 text-xs text-muted">
              Essential first impression for technical recruiters and hiring managers.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted">
          <span className="hidden sm:inline rounded-full border border-line px-2.5 py-0.5">
            Role clarity & Contact channels
          </span>
          <span className="font-medium text-content/80">Always included</span>
        </div>
      </div>

      {/* الحالات: تحميل / انتظار username / فاضي / ريبوهات */}
      {loading ? (
        <ul className="divide-y divide-line border-t border-line">
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="h-[72px] animate-pulse bg-content/5" />
          ))}
        </ul>
      ) : waitingForLink ? (
        <p className="border-t border-line px-6 sm:px-8 py-8 text-sm text-muted">
          Enter a GitHub username (or profile link) and press Fetch to see the repositories.
        </p>
      ) : repos.length === 0 ? (
        <p className="border-t border-line px-6 sm:px-8 py-8 text-sm text-muted">
          No public repositories found.
        </p>
      ) : (
        <>
          <p className="border-t border-line px-6 sm:px-8 py-2.5 text-xs text-muted">
            Showing {repos.length} of {total} repositories · newest first
          </p>

          {repos.map((repo) => (
            <RepoRow
              key={repo.id}
              repo={repo}
              checked={selected.has(repo.id)}
              onToggle={onToggle}
            />
          ))}

          {hasMore && (
            <div className="border-t border-line px-6 sm:px-8 py-4 text-center">
              <button
                type="button"
                onClick={onLoadMore}
                disabled={loadingMore}
                className="rounded-xl border border-line bg-main/60 px-5 py-2.5 text-sm font-medium text-content transition hover:border-primary/60 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loadingMore ? "Loading..." : `Show more repositories (${left} left)`}
              </button>
            </div>
          )}
        </>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line bg-main/30 px-6 sm:px-8 py-5">
        <div>
          <p className="font-medium text-sm sm:text-base text-content">
            Profile + {count} {count === 1 ? "repository" : "repositories"} selected
          </p>
          {hiddenSelected > 0 && (
            <p className="mt-0.5 text-xs text-muted">
              {hiddenSelected} selected {hiddenSelected === 1 ? "repo is" : "repos are"} further down. Press "Show more" to see {hiddenSelected === 1 ? "it" : "them"}.
            </p>
          )}
          <p className="mt-0.5 text-xs text-muted">
            Estimated audit turnaround: ~18 seconds
          </p>
          {error && <p className="mt-1 text-sm text-warning">{error}</p>}
        </div>

        <button
          type="button"
          onClick={onSubmit}
          disabled={loading || submitting || waitingForLink}
          className="flex items-center gap-3 rounded-full bg-primary px-7 py-3 text-sm font-medium text-white shadow-lg shadow-primary/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? (
            "Starting..."
          ) : (
            <>
              <span>Start Coach Review</span>
              <span aria-hidden="true">→</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}