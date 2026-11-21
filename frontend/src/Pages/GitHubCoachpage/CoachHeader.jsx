const STEPS = ["Source", "Select", "Review"];

function Stepper({ current }) {
  return (
    <ol className="flex items-center gap-4 text-sm">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const active = n <= current;
        return (
          <li key={label} className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium ${
                  active ? "bg-indigo-soft text-white" : "border border-line text-muted"
                }`}
              >
                {n}
              </span>
              <span className={active ? "font-medium text-content" : "text-muted"}>{label}</span>
            </div>
            {n < STEPS.length && <span className="h-px w-10 bg-line" />}
          </li>
        );
      })}
    </ol>
  );
}

export default function CoachHeader({ step }) {
  return (
    <section className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
      <div>
        <h1 className="font-serif text-5xl leading-none md:text-6xl">
          GitHub{" "}
          <em className="bg-highlight px-1 italic">Coach</em>
        </h1>
        <p className="mt-5 max-w-xl text-lg text-muted">
          The coach reads your public GitHub and tells you what to improve. It never changes
          anything for you.
        </p>
      </div>
      <Stepper current={step} />
    </section>
  );
}