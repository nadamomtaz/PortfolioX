import { Minus, Plus, Square } from "lucide-react";
import PortfolioSite from "./PortfolioSite";

export default function LivePreview({
  url = "",
  zoom = 100,
  onZoomChange,
  device = "desktop",
  profile = {},
}) {
  const isMobile = device === "mobile";

  return (
    <section className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-card/60">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5 text-xs">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
            <span className="h-2 w-2 rounded-full bg-accent" />
            Live Render
          </span>
          <span className="text-muted">•</span>
          <span className="truncate font-mono text-xs text-muted">
            {url || "Draft preview (not published yet)"}
          </span>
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

          {url && (
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-main px-2.5 py-1 text-[11px] text-muted transition hover:border-primary hover:text-content"
            >
              <Square size={10} />
              <span>Open Tab</span>
            </a>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-main/40 p-4">
        <div
          style={{ transform: `scale(${zoom / 100})`, transformOrigin: "top center" }}
          className={`mx-auto transition-all ${isMobile ? "max-w-[390px]" : "max-w-full"}`}
        >
          <PortfolioSite profile={profile} />
        </div>
      </div>
    </section>
  );
}