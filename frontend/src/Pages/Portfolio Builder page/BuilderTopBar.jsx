import { ChevronDownIcon, PlusIcon, DesktopIcon, MobileIcon, HistoryIcon } from "./builderIcons";

export default function BuilderTopBar({ sources, device, onDeviceChange, version, saved, onAddSource }) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-line bg-card/40 px-6 py-3">
      <span className="font-mono text-xs font-semibold uppercase tracking-widest text-muted">Sources</span>

      {sources.map((s) => (
        <button key={s.id} type="button"
          className="flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm transition hover:border-primary">
          <span className={`h-2 w-2 rounded-full ${s.color}`} />
          <span className="text-accent">{s.label}</span>
          <span className="hidden text-xs text-muted sm:inline">({s.status})</span>
          <ChevronDownIcon size={12} className="text-muted" />
        </button>
      ))}

      <button type="button" onClick={onAddSource}
        className="flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-sm transition hover:border-primary">
        <PlusIcon size={14} /> Add GitHub or PDF
      </button>

      <div className="mx-auto flex items-center gap-1 rounded-full border border-line bg-main p-1">
        {[
          { id: "desktop", label: "Desktop", Icon: DesktopIcon },
          { id: "mobile", label: "Mobile", Icon: MobileIcon },
        ].map(({ id, label, Icon }) => (
          <button key={id} type="button" onClick={() => onDeviceChange(id)}
            className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm transition ${
              device === id ? "bg-card text-content" : "text-muted hover:text-content"
            }`}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      <div className="ml-auto flex items-center gap-3 text-sm text-muted">
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-accent" />
          {saved ? "All changes saved" : "Unsaved changes"} • <span className="text-accent">{version}</span>
        </span>
        <button type="button" aria-label="Version history" className="transition hover:text-content">
          <HistoryIcon size={18} />
        </button>
      </div>
    </div>
  );
}