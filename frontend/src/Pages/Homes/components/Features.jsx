const FEATURES = [
  {
    number: "01",
    title: "10-Second Test",
    text: "Ensure hiring managers grasp what you built, which tech was used, and why it matters in seconds.",
    badge: "bg-indigo-soft/15 text-indigo-soft border-indigo-soft/30",
  },
  {
    number: "02",
    title: "Zero GitHub Writes",
    text: "We only read public repositories. Your code, branches, and commits remain entirely untouched.",
    badge: "bg-accent/15 text-accent border-accent/30",
  },
  {
    number: "03",
    title: "Custom Domain Ready",
    text: "Publish instantly under your own domain or get a clean custom link ready for LinkedIn and resumes.",
    badge: "bg-primary/15 text-primary border-primary/30",
  },
];

export default function Features() {
  return (
    <section className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 md:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.number} className="flex gap-4">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border font-mono text-xs ${f.badge}`}
            >
              {f.number}
            </span>
            <div>
              <h3 className="text-sm font-semibold text-content">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {f.text}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}