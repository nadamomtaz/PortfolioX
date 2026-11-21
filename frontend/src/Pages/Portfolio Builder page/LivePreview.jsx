import { ExternalIcon, MinusIcon, PlusIcon } from "./builderIcons";
import LiveCanvas from "./LiveCanvas";

export default function LivePreview({ url, zoom, onZoomChange, device, code }) {
  const step = (d) => onZoomChange(Math.min(150, Math.max(50, zoom + d)));

  return (
    <section className="flex min-h-0 flex-col">
      <div className="flex items-center gap-3 border-b border-line px-6 py-3 text-sm">
        <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-accent">
          <span className="h-2 w-2 rounded-full bg-accent" /> Live Render
        </span>
        <span className="text-muted">•</span>
        <span className="truncate text-muted">{url}</span>

        <div className="ml-auto flex items-center gap-3 text-muted">
          <button type="button" onClick={() => step(-10)} aria-label="Zoom out" className="hover:text-content">
            <MinusIcon size={16} />
          </button>
          <span className="w-12 text-center font-mono text-content">{zoom}%</span>
          <button type="button" onClick={() => step(10)} aria-label="Zoom in" className="hover:text-content">
            <PlusIcon size={16} />
          </button>
          <span className="h-5 w-px bg-line" />
          <a href={url} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-content">
            <ExternalIcon size={15} /> Open Tab
          </a>
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-main p-8">
        <LiveCanvas code={code} zoom={zoom} device={device} />
      </div>
    </section>
  );
}