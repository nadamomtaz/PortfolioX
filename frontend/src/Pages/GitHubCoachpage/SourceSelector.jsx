function Radio({ checked }) {
  return (
    <span
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
        checked ? "border-indigo-soft" : "border-content"
      }`}
    >
      {checked && <span className="h-2 w-2 rounded-full bg-indigo-soft" />}
    </span>
  );
}

const cardClass = (active) =>
  `rounded-2xl border p-5 transition ${
    active
      ? "border-primary bg-primary/10"
      : "border-line hover:border-primary/50"
  }`;

export default function SourceSelector({
  mode,
  onModeChange,
  connectedHandle = "",
  repoCount = 0,
  url,
  onUrlChange,
  onLoad,
  loading,
  linkError = "",
}) {
  const hasConnected = Boolean(connectedHandle);

  return (
    <section className="rounded-2xl border border-line bg-card p-6 sm:p-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg sm:text-xl font-semibold">Where is your GitHub?</h2>
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-[11px] font-semibold tracking-wider text-emerald-400">
          AUTHENTICATION VERIFIED
        </span>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {/* الحساب المربوط (متاح بس لو دخل بـ GitHub) */}
        <label
          className={`${cardClass(mode === "connected")} flex items-start gap-4 ${
            hasConnected ? "cursor-pointer" : "cursor-not-allowed opacity-60"
          }`}
        >
          <input
            type="radio"
            name="source"
            className="sr-only"
            disabled={!hasConnected}
            checked={mode === "connected"}
            onChange={() => onModeChange("connected")}
          />
          <div className="mt-0.5">
            <Radio checked={mode === "connected"} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-medium text-content">Use connected account</p>
              {hasConnected && (
                <span className="rounded-md bg-primary/20 px-2 py-0.5 font-mono text-xs text-primary">
                  @{connectedHandle}
                </span>
              )}
            </div>

            {hasConnected ? (
              <p className="mt-1.5 text-xs text-muted">
                {mode === "connected" && repoCount > 0
                  ? `${repoCount} public repositories found (forks hidden)`
                  : "Your public repositories, newest first."}
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-muted">
                Not connected. Log in with GitHub to use this option.
              </p>
            )}
          </div>
        </label>

        {/* أي username أو لينك */}
        <div
          className={cardClass(mode === "link")}
          onClick={() => onModeChange("link")}
        >
          <label className="flex cursor-pointer items-center gap-4">
            <input
              type="radio"
              name="source"
              className="sr-only"
              checked={mode === "link"}
              onChange={() => onModeChange("link")}
            />
            <Radio checked={mode === "link"} />
            <span className="font-medium text-content">
              Or inspect any public GitHub profile
            </span>
          </label>

          <p className="mt-1.5 pl-9 text-xs text-muted">
            Type a username or paste a profile link. Audit your own work, peers, or candidates.
          </p>

          <form
            className="mt-4 flex gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              onLoad();
            }}
          >
            <input
              type="text"
              value={url}
              onChange={(e) => onUrlChange(e.target.value)}
              onFocus={() => onModeChange("link")}
              placeholder="username  or  https://github.com/username"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={Boolean(linkError)}
              className={`min-w-0 flex-1 rounded-xl border bg-main px-4 py-2.5 font-mono text-sm text-content outline-none placeholder:text-muted focus:border-primary ${
                linkError ? "border-red-400/70" : "border-line"
              }`}
            />
            <button
              type="submit"
              disabled={mode !== "link" || !url.trim() || loading}
              className="rounded-xl border border-line bg-main/70 px-5 py-2.5 text-sm font-medium text-content transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading && mode === "link" ? "Fetching..." : "Fetch"}
            </button>
          </form>

          {linkError && (
            <p role="alert" className="mt-2 text-xs text-red-400">
              {linkError}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}