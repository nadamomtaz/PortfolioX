const STEPS = ["Source", "Select", "Review"];

function Stepper({ current }) {
  return (
    <ol className="flex items-center gap-3 text-xs sm:text-sm">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const done = n < current;
        const active = n === current;
        return (
          <li key={label} className="flex items-center gap-2.5">
            <div className="flex items-center gap-2">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold transition ${
                  active
                    ? "bg-primary text-white shadow-sm"
                    : done
                    ? "bg-primary/20 text-primary border border-primary/40"
                    : "border border-line bg-card/60 text-muted"
                }`}
              >
                {done ? "✓" : n}
              </span>
              <span
                className={`font-medium ${
                  active ? "text-content" : done ? "text-content/85" : "text-muted"
                }`}
              >
                {label}
              </span>
            </div>
            {n < STEPS.length && <span className="h-px w-6 sm:w-8 bg-line" />}
          </li>
        );
      })}
    </ol>
  );
}

export default function CoachHeader({ step = 2 }) {
  return (
    <section className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
      <div>
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-line bg-card/70 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span>PROFILE AUDIT ENGINE</span>
          <span className="text-line">•</span>
          <span>v2.4 Developer Heuristics</span>
        </div>

        <h1 className="font-serif text-5xl leading-none md:text-6xl">
          GitHub{" "}
          <em className="bg-highlight px-1.5 py-0.5 italic text-content not-italic">
            <span className="italic">Coach</span>
          </em>
        </h1>

        <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-muted">
          The coach inspects your public repositories and profile to identify gaps
          recruiters notice. It never commits, clones privately, or changes anything
          automatically.
        </p>
      </div>

      <div className="rounded-2xl border border-line bg-card/60 px-4 py-3 self-start md:self-auto">
        <Stepper current={step} />
      </div>
    </section>
  );
}