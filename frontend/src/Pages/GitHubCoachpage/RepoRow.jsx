const README_BADGES = {
  none: { text: "No README", tone: "neutral" },
  title_only: { text: "README: title only", tone: "warn" },
  short: { text: "README: short", tone: "warn" },
};

const TONES = {
  warn: "bg-warning/15 text-warning border border-warning/30",
  neutral: "bg-content/10 text-content/80 border border-line",
};

function getBadge(repo) {
  if (README_BADGES[repo.readmeStatus]) return README_BADGES[repo.readmeStatus];
  if (repo.hasDescription === false || !repo.description) {
    return { text: "No description", tone: "neutral" };
  }
  return null;
}

export default function RepoRow({ repo, checked, onToggle }) {
  const badge = getBadge(repo);

  return (
    <label className="flex cursor-pointer items-start gap-4 border-t border-line px-6 py-4 transition hover:bg-content/5">
      <input
        type="checkbox"
        checked={checked}
        onChange={() => onToggle(repo.id)}
        className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-primary"
      />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="truncate font-mono text-sm sm:text-base font-medium text-content">
            {repo.name}
          </span>

          {typeof repo.stars === "number" && (
            <span className="inline-flex items-center gap-1 text-xs text-muted">
              ★ {repo.stars}
            </span>
          )}

          {typeof repo.forks === "number" && (
            <span className="inline-flex items-center gap-1 text-xs text-muted">
              ⑂ {repo.forks}
            </span>
          )}
        </div>

        <p className="mt-1 line-clamp-2 text-xs sm:text-sm text-muted">
          {repo.description || "No repository description provided."}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3 self-center">
        {badge && (
          <span
            className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${
              TONES[badge.tone] || TONES.neutral
            }`}
          >
            {badge.tone === "warn" && "▲ "}
            {badge.text}
          </span>
        )}

        {repo.language && (
          <span className="hidden w-24 items-center justify-end gap-2 text-xs sm:text-sm text-muted sm:flex">
            <span
              className="h-2.5 w-2.5 rounded-full bg-muted"
              style={
                repo.languageColor
                  ? { backgroundColor: repo.languageColor }
                  : undefined
              }
            />
            <span className="truncate">{repo.language}</span>
          </span>
        )}
      </div>
    </label>
  );
}