const README_BADGES = {
  none: { text: "No README", tone: "neutral" },
  title_only: { text: "README: title only", tone: "warn" },
  short: { text: "README: short", tone: "warn" },
};

function getBadge(repo) {
  if (README_BADGES[repo.readmeStatus]) return README_BADGES[repo.readmeStatus];
  if (repo.hasDescription === false) return { text: "No description", tone: "neutral" };
  return null;
}

const TONES = {
  warn: "bg-warning/15 text-warning",
  neutral: "bg-content/10 text-content",
};

export default function RepoRow({ repo, checked, onToggle }) {
  const badge = getBadge(repo);

  return (
    <label className="flex cursor-pointer items-center gap-4 border-t border-line px-6 py-4 transition hover:bg-content/5">
      <input
        type="checkbox"
        checked={checked}
        onChange={() => onToggle(repo.id)}
        className="h-5 w-5 cursor-pointer accent-primary"
      />
      <span className="flex-1 truncate font-mono">{repo.name}</span>

      {badge && (
        <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs ${TONES[badge.tone]}`}>
          {badge.tone === "warn" && "⚠ "}
          {badge.text}
        </span>
      )}

      <span className="hidden w-28 items-center gap-2 text-sm text-muted sm:flex">
        {repo.language && (
          <>
            <span
              className="h-2 w-2 rounded-full bg-muted"
              style={repo.languageColor ? { backgroundColor: repo.languageColor } : undefined}
            />
            {repo.language}
          </>
        )}
      </span>
    </label>
  );
}