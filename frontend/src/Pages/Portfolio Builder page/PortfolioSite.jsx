import { ExternalLink } from "lucide-react";

const toHref = (value) => {
  const s = String(value || "").trim();
  if (!s) return "";
  return /^https?:\/\//i.test(s) ? s : `https://${s}`;
};

const githubHref = (value) => {
  const s = String(value || "").trim();
  return /^[\w-]+$/.test(s) ? `https://github.com/${s}` : toHref(s);
};

const linkedinHref = (value) => {
  const s = String(value || "").trim();
  return /^[\w-]+$/.test(s) ? `https://www.linkedin.com/in/${s}` : toHref(s);
};

const arr = (v) => (Array.isArray(v) ? v : []);

export default function PortfolioSite({ profile = {} }) {
  const p = {
    avatar: profile.avatar || "",
    name: profile.name || "",
    title: profile.title || "",
    headline: profile.headline || "",
    availability: profile.availability || "",
    bio: profile.bio || "",
    skills: arr(profile.skills),
    projects: arr(profile.projects),
    experience: arr(profile.experience),
    education: arr(profile.education),
    contact: profile.contact || {},
  };

  const contactLinks = [
    p.contact.email && {
      label: "Email",
      value: p.contact.email,
      href: `mailto:${p.contact.email}`,
    },
    p.contact.github && {
      label: "GitHub",
      value: p.contact.github,
      href: githubHref(p.contact.github),
    },
    p.contact.linkedin && {
      label: "LinkedIn",
      value: p.contact.linkedin,
      href: linkedinHref(p.contact.linkedin),
    },
    p.contact.website && {
      label: "Website",
      value: p.contact.website,
      href: toHref(p.contact.website),
    },
  ].filter(Boolean);

  const isEmpty =
    !p.avatar &&
    !p.name &&
    !p.title &&
    !p.headline &&
    !p.bio &&
    p.skills.length === 0 &&
    p.projects.length === 0 &&
    p.experience.length === 0 &&
    p.education.length === 0 &&
    contactLinks.length === 0;

  const displayName = p.name || "Your Name";

  return (
    <div className="overflow-hidden rounded-2xl bg-white text-slate-900 shadow-2xl">
      {isEmpty ? (
        <div className="px-7 py-20 text-center text-sm text-slate-500">
          Your portfolio will appear here. Tell the coach about yourself, or
          fill in the About tab on the right.
        </div>
      ) : (
        <>
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-7 py-5">
            <div className="flex items-center gap-2.5">
              <span className="font-serif text-base font-bold text-slate-900">
                {displayName}
              </span>
              {p.title && (
                <span className="rounded-md bg-purple-100 px-2.5 py-0.5 text-[11px] font-medium text-purple-700">
                  {p.title}
                </span>
              )}
            </div>

            <nav className="flex items-center gap-5 text-xs text-slate-500">
              {p.projects.length > 0 && <span>Work</span>}
              {p.experience.length > 0 && <span>Experience</span>}
              {p.skills.length > 0 && <span>Stack</span>}
              {contactLinks.length > 0 && (
                <span className="rounded-lg bg-slate-900 px-3.5 py-1.5 font-medium text-white">
                  Contact
                </span>
              )}
            </nav>
          </header>

          <div className="space-y-8 px-7 py-8">
            <div className="space-y-4">
              {p.avatar && (
                <img src={p.avatar} alt={displayName} className="h-24 w-24 rounded-full border border-slate-200 object-cover" />
              )}

              {(p.title || p.availability) && (
                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
                  {p.title && (
                    <span className="font-semibold text-purple-600">{p.title}</span>
                  )}
                  {p.title && p.availability && (
                    <span className="text-slate-300">•</span>
                  )}
                  {p.availability && (
                    <span className="text-slate-400">{p.availability}</span>
                  )}
                </div>
              )}

              <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">
                Hi, I'm <span className="text-purple-600">{displayName}</span>
                {p.headline ? ` — ${p.headline}` : ""}
              </h1>

              {p.bio && (
                <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
                  {p.bio}
                </p>
              )}

              {p.skills.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {p.skills.map((skill, idx) => (
                    <span
                      key={`${skill}-${idx}`}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {p.projects.length > 0 && (
              <div className="space-y-4 border-t border-slate-100 pt-6">
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider">
                  <span className="font-semibold text-slate-500">Selected Work</span>
                  <span className="text-purple-600">{p.projects.length} Projects</span>
                </div>

                <div className="space-y-4">
                  {p.projects.map((proj, idx) => {
                    const href = toHref(proj.link);
                    return (
                      <article
                        key={proj.id || idx}
                        className="rounded-xl border border-slate-200/90 bg-white p-5 transition hover:border-purple-200"
                      >
                        <div className="flex items-start gap-3.5">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100 font-mono text-xs font-bold text-purple-700">
                            {String(idx + 1).padStart(2, "0")}
                          </div>
                          <div className="min-w-0">
                            <h3 className="inline-flex items-center gap-1.5 font-serif text-base font-bold text-slate-900">
                              <span>{proj.title}</span>
                              {href && <ExternalLink size={13} className="text-slate-400" />}
                            </h3>
                            {(proj.subtitle || proj.period) && (
                              <p className="text-xs text-slate-500">
                                {[proj.subtitle, proj.period].filter(Boolean).join(" · ")}
                              </p>
                            )}
                          </div>
                        </div>

                        {proj.description && (
                          <p className="mt-3 text-xs leading-relaxed text-slate-600">
                            {proj.description}
                          </p>
                        )}

                        {(arr(proj.stack).length > 0 || href) && (
                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
                            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-500">
                              {arr(proj.stack).map((tech, tIdx) => (
                                <span key={`${tech}-${tIdx}`}>
                                  {tIdx > 0 && <span className="mr-2 text-slate-300">•</span>}
                                  {tech}
                                </span>
                              ))}
                            </div>
                            {href && (
                              <a
                                href={href}
                                target="_blank"
                                rel="noreferrer"
                                className="font-medium text-purple-600 hover:underline"
                              >
                                View project
                              </a>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            )}

            {p.experience.length > 0 && (
              <div className="space-y-4 border-t border-slate-100 pt-6">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Experience
                </span>
                <ul className="space-y-4">
                  {p.experience.map((job, idx) => (
                    <li key={job.id || idx}>
                      <p className="font-serif text-base font-bold text-slate-900">
                        {job.title}
                        {job.company ? ` — ${job.company}` : ""}
                      </p>
                      {job.period && (
                        <p className="font-mono text-[11px] text-slate-400">{job.period}</p>
                      )}
                      {job.description && (
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {job.description}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {p.education.length > 0 && (
              <div className="space-y-4 border-t border-slate-100 pt-6">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Education
                </span>
                <ul className="space-y-3">
                  {p.education.map((ed, idx) => (
                    <li key={ed.id || idx}>
                      <p className="font-serif text-base font-bold text-slate-900">
                        {ed.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {[ed.degree, ed.period].filter(Boolean).join(" · ")}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {contactLinks.length > 0 && (
              <div className="space-y-3 border-t border-slate-100 pt-6">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Contact
                </span>
                <div className="flex flex-wrap gap-3">
                  {contactLinks.map((c) => (
                    <a
                      key={c.label}
                      href={c.href}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs text-slate-700 transition hover:border-purple-300 hover:text-purple-700"
                    >
                      <span className="font-semibold">{c.label}:</span> {c.value}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}