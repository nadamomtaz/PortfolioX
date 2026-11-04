import { useEffect, useRef, useState } from "react";

/* ---------- عناصر صغيرة ---------- */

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

/* ---------- Portfolio ---------- */

function BeforePortfolio() {
  return (
    <>
      <PanelLabel>Before</PanelLabel>

      <div className="mt-4 rounded-lg border border-line bg-main p-3 font-mono text-[11px] text-content">
        <p className="mb-2 text-muted">github.com/omar-hassan</p>
        <p className="py-0.5">test123 <span className="text-muted">· no description</span></p>
        <p className="py-0.5">final-final-v2 <span className="text-muted">· no README</span></p>
        <p className="py-0.5">api-test-copy <span className="text-muted">· no README</span></p>
      </div>

      <div className="mt-3 rounded-lg border border-line bg-main p-3 text-xs">
        <p className="font-mono text-[11px] text-muted">linkedin.com/in/omar-hassan</p>
        <p className="mt-2 font-medium text-content">Omar Hassan</p>
        <p className="text-muted">Junior Developer · Freelance</p>
        <p className="mt-1 text-[11px] italic text-muted">About: (empty)</p>
      </div>

      <span className="mt-3 inline-block rounded-md border border-line bg-main px-2 py-1 font-mono text-[11px] text-muted">
        CV_final_v3.pdf
      </span>

      <p className="mt-4 font-mono text-[10px] text-muted">Fragmented &amp; uncurated</p>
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
          <div aria-hidden="true" className="h-11 w-11 shrink-0 rounded-full bg-line" />
          <div>
            <p className="font-mono text-sm">omar-hassan</p>
            <p className="text-[11px] italic text-muted">No bio · No location · No links</p>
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
          Backend developer · .NET &amp; SQL. Building reliable APIs and services.
        </p>
        <p className="mt-1 text-[10px] text-slate-500">Cairo, Egypt · omarhassan.dev</p>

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

/* ---------- الفاصل القابل للسحب ---------- */

const VARIANTS = {
  portfolio: {
    label: "Comparison: a messy list of repositories versus an organized portfolio",
    Before: BeforePortfolio,
    After: AfterPortfolio,
  },
  github: {
    label: "Comparison: a profile with no README versus a profile with a clear README",
    Before: BeforeGithub,
    After: AfterGithub,
  },
};

const REST_POSITION = 8;

function Slider({ variant }) {
  const { Before, After, label } = VARIANTS[variant];

  const [position, setPosition] = useState(100);
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef(null);
  const frame = useRef(null);
  const interacted = useRef(false);
  const dragging = useRef(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      setPosition(REST_POSITION);
      return;
    }

    const start = performance.now();
    const duration = 2200;

    function animate(now) {
      if (interacted.current) return;
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setPosition(100 - eased * (100 - REST_POSITION));
      if (progress < 1) frame.current = requestAnimationFrame(animate);
    }

    frame.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame.current);
  }, []);

  function stopIntro() {
    interacted.current = true;
    if (frame.current) cancelAnimationFrame(frame.current);
  }

  function updateFromX(clientX) {
    const bounds = containerRef.current?.getBoundingClientRect();
    if (!bounds) return;
    const next = ((clientX - bounds.left) / bounds.width) * 100;
    setPosition(Math.max(0, Math.min(100, next)));
  }

  function onPointerDown(event) {
    stopIntro();
    dragging.current = true;
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    updateFromX(event.clientX);
  }

  function onPointerMove(event) {
    if (dragging.current) updateFromX(event.clientX);
  }

  function onPointerUp() {
    dragging.current = false;
    setIsDragging(false);
  }

  function onKeyboardChange(event) {
    stopIntro();
    setPosition(Number(event.target.value));
  }

  const pos = { left: `${position}%` };
  const sliderValue = Math.round(position / 5) * 5;

  return (
    <div
      ref={containerRef}
      role="group"
      aria-label={label}
      className={`relative grid min-h-[420px] touch-pan-y select-none overflow-hidden rounded-2xl border border-line ${
        isDragging ? "cursor-grabbing" : "cursor-col-resize"
      }`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {/* BEFORE */}
      <div className="col-start-1 row-start-1 overflow-hidden bg-card p-5 pb-10 sm:p-8 sm:pb-10">
        <Before />
      </div>

      {/* AFTER */}
      <div
        className="col-start-1 row-start-1 overflow-hidden bg-white p-5 pb-10 pl-8 text-slate-900 sm:p-8 sm:pb-10 sm:pl-12"
        style={{ clipPath: `inset(0 0 0 ${position}%)` }}
        aria-hidden="true"
      >
        <After />
      </div>

      {/* الخط */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 top-0 z-10 w-0.5 -translate-x-1/2 bg-primary"
        style={pos}
      />

      {/* الزرار */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-1/2 z-20 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-white ring-4 ring-main transition-transform duration-150 ${
          isDragging ? "scale-110" : ""
        }`}
        style={pos}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          <path d="M9 7l-5 5 5 5" />
          <path d="M15 7l5 5-5 5" />
        </svg>
      </div>

      <span className="pointer-events-none absolute bottom-3 right-4 z-10 font-mono text-xs text-slate-400">
        Sample data
      </span>

      <input
        type="range"
        min="0"
        max="100"
        step="5"
        value={sliderValue}
        onChange={onKeyboardChange}
        aria-label="Comparison divider"
        aria-valuetext={`Showing ${100 - sliderValue}% of the improved version`}
        className="sr-only"
      />
    </div>
  );
}

/* ---------- التابات + الفاصل (ده اللي بيتصدّر) ---------- */

const TABS = [
  { id: "portfolio", label: "Portfolio" },
  { id: "github", label: "GitHub profile" },
];

export default function BeforeAfter() {
  const [tab, setTab] = useState("portfolio");

  return (
    <div className="w-full">
      <div
        role="tablist"
        className="mb-4 flex w-fit rounded-full border border-line bg-card p-1 lg:ml-auto"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-full px-5 py-2 font-mono text-xs uppercase tracking-wider transition ${
              tab === t.id
                ? "bg-content text-main"
                : "text-muted hover:text-content"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* key بتعيد الأنيميشن كل ما التاب يتغير */}
      <Slider key={tab} variant={tab} />
    </div>
  );
}