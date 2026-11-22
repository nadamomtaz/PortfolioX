import { useState } from "react";

import {
  RefreshIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "./builderIcons";

const DEFAULT_SKILLS = [
  "C#",
  ".NET 8",
  "PostgreSQL",
  "Docker",
  "Redis",
];

function extractSkillsFromCode(code) {
  if (!code || typeof code !== "string") {
    return DEFAULT_SKILLS;
  }

  const match = code.match(
    /const\s+skills\s*=\s*\[([^\]]*)\]/
  );

  if (!match) {
    return DEFAULT_SKILLS;
  }

  const items = match[1]
    .split(",")
    .map((s) => s.trim().replace(/^["']|["']$/g, ""))
    .filter(Boolean);

  return items.length ? items : DEFAULT_SKILLS;
}

export default function LivePreview({
  url,
  zoom,
  onZoomChange,
  device,
  code,
  skills,
}) {
  const [reloadKey, setReloadKey] = useState(0);

  const displaySkills = Array.isArray(skills)
    ? skills
    : extractSkillsFromCode(code);

  const handleZoomOut = () => {
    onZoomChange?.(
      Math.max(50, (zoom ?? 100) - 10)
    );
  };

  const handleZoomIn = () => {
    onZoomChange?.(
      Math.min(150, (zoom ?? 100) + 10)
    );
  };

  const handleRefresh = () => {
    setReloadKey((k) => k + 1);
  };

  return (
    <section className="flex min-h-0 flex-col bg-main">

      {/* Preview Header */}
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5 text-xs text-muted">

        <div className="flex min-w-0 items-center gap-2">
          <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-emerald-400" />

          <span className="truncate font-mono">
            {url || "https://yourportfolio.dev"}
          </span>
        </div>

        {/* Preview Controls */}
        <div className="flex items-center gap-1.5">

          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Zoom out"
            className="rounded-lg border border-line bg-card p-1.5 text-content transition hover:border-primary"
          >
            <ZoomOutIcon size={14} />
          </button>

          <span className="min-w-[44px] text-center font-mono text-content">
            {zoom ?? 100}%
          </span>

          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Zoom in"
            className="rounded-lg border border-line bg-card p-1.5 text-content transition hover:border-primary"
          >
            <ZoomInIcon size={14} />
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            aria-label="Reload preview"
            className="ml-1 rounded-lg border border-line bg-card p-1.5 text-content transition hover:border-primary"
          >
            <RefreshIcon size={14} />
          </button>

        </div>
      </div>

      {/* Preview Content */}
      <div className="flex-1 overflow-auto bg-main p-8">

        {!code ? (
          <div className="mx-auto mt-24 max-w-sm text-center text-sm text-muted">
            Your portfolio will appear here once the AI generates or updates your site.
          </div>
        ) : (
          <div
            key={reloadKey}
            style={{
              transform: `scale(${(zoom ?? 100) / 100})`,
              transformOrigin: "top center",
            }}
            className={`mx-auto transition-all ${
              device === "mobile"
                ? "max-w-[390px]"
                : "max-w-3xl"
            }`}
          >

            {/* Portfolio Preview */}
            <div className="overflow-hidden rounded-3xl bg-white p-10 text-slate-900 shadow-2xl">

              <p className="font-mono text-xs uppercase tracking-widest text-slate-500">
                SOFTWARE ENGINEER
              </p>

              <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight text-slate-900 sm:text-5xl">
                Hi, I'm{" "}
                <span className="text-violet-600">
                  Omar Hassan
                </span>{" "}
                — backend developer building{" "}
                <em className="font-normal italic text-slate-800">
                  reliable APIs.
                </em>
              </h1>

              {/* Skills */}
              <div className="mt-8 flex flex-wrap gap-2.5">

                {displaySkills.map((s) => (
                  <span
                    key={s}
                    className="rounded-lg border border-slate-200 bg-slate-100 px-3.5 py-1.5 font-sans text-xs font-medium text-slate-700"
                  >
                    {s}
                  </span>
                ))}

              </div>

            </div>
          </div>
        )}

      </div>
    </section>
  );
}