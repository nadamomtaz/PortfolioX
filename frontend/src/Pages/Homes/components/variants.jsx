/* ---------- عناصر صغيرة مشتركة ---------- */

function Tag({ children }) {
  return (
    <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10px] text-slate-700">
      {children}
    </span>
  );
}

function PanelLabel({ children, dark = true }) {
  return (
    <span
      className={`font-mono text-[10px] uppercase tracking-[0.18em] ${
        dark ? "text-muted" : "text-slate-500"
      }`}
    >
      {children}
    </span>
  );
}

/* نافذة المتصفح (جوه الـ After الأبيض) */
function Chrome({ url, children }) {
  return (
    <div className="mt-4 overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="flex items-center gap-2 border-b border-slate-200 px-3 py-2">
        <span className="flex gap-1" aria-hidden="true">
          <i className="h-2 w-2 rounded-full bg-slate-300" />
          <i className="h-2 w-2 rounded-full bg-slate-300" />
          <i className="h-2 w-2 rounded-full bg-slate-300" />
        </span>
        <span className="truncate rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-500">
          {url}
        </span>
      </div>
      <div className="p-3 sm:p-4">{children}</div>
    </div>
  );
}

/* ---------- Portfolio ---------- */

function BeforePortfolio() {
  return (
    <>
      <PanelLabel>Before</PanelLabel>

      <div className="mt-4 rounded-lg border border-line bg-main p-3 font-mono text-[11px] text-content">
        <p className="mb-2 text-muted">github.com/omar-hassan</p>
        <p className="py-0.5">
          test123 <span className="text-muted">· no description</span>
        </p>
        <p className="py-0.5">
          final-final-v2 <span className="text-muted">· no README</span>
        </p>
        <p className="py-0.5">
          api-test-copy <span className="text-muted">· no README</span>
        </p>
      </div>

      <div className="mt-3 rounded-lg border border-line bg-main p-3 text-xs">
        <p className="font-mono text-[11px] text-muted">
          linkedin.com/in/omar-hassan
        </p>
        <p className="mt-2 font-medium text-content">Omar Hassan</p>
        <p className="text-muted">Junior Developer · Freelance</p>
        <p className="mt-1 text-[11px] italic text-muted">About: (empty)</p>
      </div>

      <span className="mt-3 inline-block rounded-md border border-line bg-main px-2 py-1 font-mono text-[11px] text-muted">
        CV_final_v3.pdf
      </span>

      <p className="mt-4 font-mono text-[10px] text-muted">
        Fragmented &amp; uncurated
      </p>
    </>
  );
}

function AfterPortfolio() {
  return (
    <>
      <PanelLabel dark={false}>After</PanelLabel>

      <Chrome url="omarhassan.dev">
        <p className="text-[11px] font-medium">Omar Hassan</p>
        <h3 className="mt-1 font-serif text-xl leading-snug sm:text-2xl">
          Backend developer building reliable APIs and services.
        </h3>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <Tag>.NET</Tag>
          <Tag>SQL</Tag>
          <Tag>Docker</Tag>
        </div>

        <div className="mt-3 rounded-lg border border-slate-200 p-2.5">
          <p className="text-[11px] font-semibold">Booking API</p>
          <p className="text-[10px] text-slate-500">
            REST API with auth, roles and Swagger docs.
          </p>
        </div>
      </Chrome>
    </>
  );
}

/* ---------- GitHub profile ---------- */

function BeforeGithub() {
  return (
    <>
      <PanelLabel>Before</PanelLabel>

      <div className="mt-4 rounded-lg border border-line bg-main p-3 text-content">
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="h-11 w-11 shrink-0 rounded-full bg-line"
          />
          <div>
            <p className="font-mono text-sm">omar-hassan</p>
            <p className="text-[11px] italic text-muted">
              No bio · No location · No links
            </p>
          </div>
        </div>
      </div>

      <div className="mt-3 rounded-lg border border-dashed border-line p-3 text-center text-[11px] italic text-muted">
        You don&apos;t have any pinned repositories yet.
      </div>

      <div className="mt-3 rounded-lg border border-line bg-main p-3 font-mono text-[11px] text-content">
        <p className="mb-2 text-muted">Repositories</p>
        {[
          ["test123", "no description"],
          ["final-final-v2", "no README"],
          ["api-test-copy", "no README"],
        ].map(([name, note]) => (
          <p key={name} className="py-0.5">
            {name} <span className="text-muted">· {note}</span>
          </p>
        ))}
      </div>
    </>
  );
}

function PinnedCard({ name, text, lang, stars }) {
  return (
    <div className="rounded-lg border border-slate-200 p-2.5">
      <p className="font-mono text-[11px] font-medium text-violet-600">{name}</p>
      <p className="mt-1 text-[10px] leading-relaxed text-slate-500">{text}</p>
      <p className="mt-2 flex items-center gap-3 text-[10px] text-slate-500">
        <span>{lang}</span>
        <span>★ {stars}</span>
      </p>
    </div>
  );
}

function AfterGithub() {
  return (
    <>
      <PanelLabel dark={false}>After</PanelLabel>

      <Chrome url="github.com/omar-hassan">
        <div className="flex items-center gap-3">
          <div
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 font-serif text-lg"
          >
            OH
          </div>
          <div>
            <p className="text-sm font-semibold">Omar Hassan</p>
            <p className="font-mono text-[10px] text-slate-500">omar-hassan</p>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed">
          Backend developer · .NET &amp; SQL. Building reliable APIs and
          services.
        </p>
        <p className="mt-1 text-[10px] text-slate-500">
          Cairo, Egypt · omarhassan.dev
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <PinnedCard
            name="booking-api"
            text="REST API with auth, roles and Swagger docs."
            lang="C#"
            stars="12"
          />
          <PinnedCard
            name="inventory-service"
            text="Stock tracking with PostgreSQL and tests."
            lang="Python"
            stars="8"
          />
        </div>
      </Chrome>
    </>
  );
}

/* ---------- اللي BeforeAfter بيستخدمه ---------- */

export const VARIANTS = {
  portfolio: {
    label:
      "Comparison: a messy list of repositories versus an organized portfolio",
    Before: BeforePortfolio,
    After: AfterPortfolio,
  },
  github: {
    label:
      "Comparison: a profile with no README versus a profile with a clear README",
    Before: BeforeGithub,
    After: AfterGithub,
  },
};