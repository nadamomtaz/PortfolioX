import { ExternalLink, Minus, Plus, Square } from "lucide-react";

const DEFAULT_PROJECTS = [
  {
    id: "proj-1",
    title: "Healthcare Booking API",
    subtitle: "REST API with JWT Role-Based Auth, Rate Limiting & Redis Cache",
    badge: "99.98% Uptime",
    badgeTone: "emerald",
    description:
      "Architected a high-concurrency patient scheduling service serving 12,000+ daily booking requests. Integrated background workers for automated reminders and clear API documentation.",
    stack: ["ASP.NET Core", "PostgreSQL", "Docker Compose"],
    linkLabel: "View Docs & Postman",
  },
  {
    id: "proj-2",
    title: "Event-Driven Inventory Engine",
    subtitle: "Microservices Architecture with RabbitMQ & FastAPI",
    badge: "Async Pub/Sub",
    badgeTone: "sky",
    description:
      "Decoupled warehouse stock updates from order checkouts using asynchronous messaging, ensuring consistent inventory state and fault-tolerant processing.",
    stack: ["Python FastAPI", "RabbitMQ", "PostgreSQL"],
    linkLabel: "Inspect Architecture",
  },
];

export default function LivePreview({
  url = "https://omarhassan.dev",
  zoom = 100,
  onZoomChange,
  device = "desktop",
  profile = {},
  skills = [],
}) {
  const name = profile?.name || "Omar Hassan";
  const roleTag = profile?.badge || profile?.role || "API Architect";
  const eyebrow = profile?.eyebrow || "SOFTWARE ENGINEER";
  const availability = profile?.availability || "Available for Backend Roles";
  const headlinePrefix = profile?.headlinePrefix || "Hi, I'm";
  const headlineHighlight = profile?.headlineHighlight || name;
  const headlineBody =
    profile?.headlineBody ||
    "Backend developer building reliable APIs and distributed systems.";
  const bio =
    profile?.bio ||
    "Focused on clean architecture, high-throughput services, and database tuning that keeps latency low under heavy loads.";

  const skillList =
    Array.isArray(skills) && skills.length > 0
      ? skills
      : [".NET 8", "C#", "PostgreSQL", "Docker", "Redis", "RabbitMQ", "Swagger/OpenAPI"];

  const projects =
    Array.isArray(profile?.projects) && profile.projects.length > 0
      ? profile.projects
      : DEFAULT_PROJECTS;

  const isMobile = device === "mobile";

  return (
    <section className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-card/60">
      {/* شريط Live Render العلوي */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5 text-xs">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
            <span className="h-2 w-2 rounded-full bg-accent" />
            Live Render
          </span>
          <span className="text-muted">•</span>
          <span className="truncate font-mono text-xs text-muted">{url}</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-line bg-main px-2 py-1 font-mono text-[11px] text-muted">
            <button
              type="button"
              onClick={() => onZoomChange?.((z) => Math.max(75, z - 10))}
              aria-label="Zoom out"
              className="p-0.5 transition hover:text-content"
            >
              <Minus size={12} />
            </button>
            <span className="px-1.5 text-content">{zoom}%</span>
            <button
              type="button"
              onClick={() => onZoomChange?.((z) => Math.min(125, z + 10))}
              aria-label="Zoom in"
              className="p-0.5 transition hover:text-content"
            >
              <Plus size={12} />
            </button>
          </div>

          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-main px-2.5 py-1 text-[11px] text-muted transition hover:border-primary hover:text-content"
          >
            <Square size={10} />
            <span>Open Tab</span>
          </a>
        </div>
      </div>

      {/* منطقة المعاينة البيضاء */}
      <div className="flex-1 overflow-y-auto bg-main/40 p-4">
        <div
          style={{
            transform: `scale(${zoom / 100})`,
            transformOrigin: "top center",
          }}
          className={`mx-auto transition-all ${
            isMobile ? "max-w-[390px]" : "max-w-full"
          }`}
        >
          <div className="overflow-hidden rounded-2xl bg-white text-slate-900 shadow-2xl">
            {/* Navbar داخل البورتفوليو */}
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-7 py-5">
              <div className="flex items-center gap-2.5">
                <span className="font-serif text-base font-bold text-slate-900">
                  {name}
                </span>
                <span className="rounded-md bg-purple-100 px-2.5 py-0.5 text-[11px] font-medium text-purple-700">
                  {roleTag}
                </span>
              </div>

              <nav className="flex items-center gap-5 text-xs text-slate-500">
                <span className="cursor-default hover:text-slate-900">Work</span>
                <span className="cursor-default hover:text-slate-900">Experience</span>
                <span className="cursor-default hover:text-slate-900">Stack</span>
                <span className="rounded-lg bg-slate-900 px-3.5 py-1.5 font-medium text-white">
                  Contact
                </span>
              </nav>
            </header>

            {/* Hero + Skills + Selected Work */}
            <div className="space-y-8 px-7 py-8">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
                  <span className="font-semibold text-purple-600">{eyebrow}</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-slate-400">{availability}</span>
                </div>

                <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">
                  {headlinePrefix}{" "}
                  <span className="text-purple-600">{headlineHighlight}</span> —{" "}
                  {headlineBody}
                </h1>

                <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
                  {bio}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {skillList.map((skill, idx) => (
                    <span
                      key={`${skill}-${idx}`}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {}
              <div className="space-y-4 border-t border-slate-100 pt-6">
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider">
                  <span className="font-semibold text-slate-500">
                    Selected Engineering Work
                  </span>
                  <span className="text-purple-600">
                    {projects.length} Repositories linked
                  </span>
                </div>

                <div className="space-y-4">
                  {projects.map((proj, idx) => {
                    const isEmerald = proj.badgeTone !== "sky";
                    return (
                      <article
                        key={proj.id || idx}
                        className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:border-purple-200"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-start gap-3.5">
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold ${
                                isEmerald
                                  ? "bg-purple-100 text-purple-700"
                                  : "bg-sky-100 text-sky-700"
                              }`}
                            >
                              0{idx + 1}
                            </div>

                            <div>
                              <h3 className="inline-flex items-center gap-1.5 font-serif text-base font-bold text-slate-900">
                                <span>{proj.title}</span>
                                <ExternalLink size={13} className="text-slate-400" />
                              </h3>
                              {proj.subtitle && (
                                <p className="text-xs text-slate-500">{proj.subtitle}</p>
                              )}
                            </div>
                          </div>

                          {proj.badge && (
                            <span
                              className={`rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold ${
                                isEmerald
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-sky-50 text-sky-700"
                              }`}
                            >
                              {proj.badge}
                            </span>
                          )}
                        </div>

                        <p className="mt-3 text-xs leading-relaxed text-slate-600">
                          {proj.description}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
                          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-500">
                            {(proj.stack || []).map((tech, tIdx) => (
                              <span key={`${tech}-${tIdx}`}>
                                {tIdx > 0 && <span className="mr-2 text-slate-300">•</span>}
                                {tech}
                              </span>
                            ))}
                          </div>

                          <span className="cursor-default font-medium text-purple-600 hover:underline">
                            {proj.linkLabel || "View Docs & Postman"}
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}