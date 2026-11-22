export default function LiveCanvas({ code, zoom, device }) {
  if (!code) {
    return (
      <div className="mx-auto mt-24 max-w-sm text-center text-muted">
        Your portfolio will appear here once the AI generates it.
      </div>
    );
  }

  const skillsMatch = String(code).match(/const\s+skills\s*=\s*(\[[\s\S]*?\]);/);
  let skills = ["C#", ".NET 8", "PostgreSQL", "Docker", "Redis"];
  if (skillsMatch) {
    try {
      skills = JSON.parse(skillsMatch[1].replace(/'/g, '"'));
    } catch {
      // keep default skills
    }
  }

  return (
    <div
      style={{ transform: `scale(${zoom / 100})`, transformOrigin: "top center" }}
      className={`mx-auto transition-all ${device === "mobile" ? "w-[390px]" : "w-full max-w-5xl"}`}
    >
      <div className="overflow-hidden rounded-3xl bg-white px-10 py-12 font-serif text-slate-900 shadow-2xl shadow-black/40">
        <p className="font-mono text-sm uppercase tracking-widest text-violet-600">
          Software Engineer
        </p>
        <h1 className="mt-6 text-5xl leading-tight">
          Hi, I'm <span className="font-semibold text-violet-600">Omar Hassan</span> — backend
          developer building <em className="text-violet-600">reliable APIs</em>.
        </h1>
        <div className="mt-8 flex flex-wrap gap-3">
          {skills.map((s) => (
            <span key={s} className="rounded-lg bg-slate-100 px-4 py-2 text-sm">
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}