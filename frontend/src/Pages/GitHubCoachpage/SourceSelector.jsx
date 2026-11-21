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
    active ? "border-primary bg-primary/10" : "border-line hover:border-primary/50"
  }`;

export default function SourceSelector({
  mode, onModeChange, handle, url, onUrlChange, onLoad, loading,
}) {
  return (
    <section className="rounded-2xl border border-line bg-card p-8">
      <h2 className="mb-5 font-semibold">Where is your GitHub?</h2>

      <div className="grid gap-5 md:grid-cols-2">
        {/* الحساب المتصل */}
        <label className={`${cardClass(mode === "connected")} flex cursor-pointer items-center gap-4`}>
          <input
            type="radio"
            name="source"
            className="sr-only"
            checked={mode === "connected"}
            onChange={() => onModeChange("connected")}
          />
          <Radio checked={mode === "connected"} />
          <div>
            <p className="font-medium">Use my connected account</p>
            {handle && <p className="mt-1 font-mono text-xs text-muted">signed in as @{handle}</p>}
          </div>
        </label>

        {/* لينك GitHub */}
        <div className={cardClass(mode === "link")} onClick={() => onModeChange("link")}>
          <label className="flex cursor-pointer items-center gap-4">
            <input
              type="radio"
              name="source"
              className="sr-only"
              checked={mode === "link"}
              onChange={() => onModeChange("link")}
            />
            <Radio checked={mode === "link"} />
            <span className="font-medium">Or paste a GitHub link</span>
          </label>

          <form
            className="mt-4 flex gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              onLoad();
            }}
          >
            <input
              type="url"
              value={url}
              onChange={(e) => onUrlChange(e.target.value)}
              onFocus={() => onModeChange("link")}
              placeholder="https://github.com/your-username"
              className="min-w-0 flex-1 rounded-xl border border-line bg-main px-4 py-3 font-mono text-sm outline-none placeholder:text-muted focus:border-primary"
            />
            <button
              type="submit"
              disabled={mode !== "link" || !url.trim() || loading}
              className="rounded-full border border-line px-6 py-3 text-sm font-medium transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading && mode === "link" ? "Loading…" : "Load"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}