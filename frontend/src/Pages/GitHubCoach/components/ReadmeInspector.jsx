import { useState } from "react";
import { Check, Copy, FileText, ShieldCheck } from "lucide-react";

function DiffLine({ line }) {
  const added = line.type === "added";
  const removed = line.type === "removed";
  return (
    <div
      className={`flex gap-3 px-3 py-1 font-serif text-sm leading-relaxed ${
        added ? "bg-primary/10" : removed ? "bg-danger/10 line-through opacity-70" : ""
      }`}
    >
      <span className={`w-8 shrink-0 select-none text-right font-mono text-xs ${added ? "text-content" : "text-muted"}`}>
        {added ? `+${line.n}` : line.n}
      </span>
      <span className="min-w-0 whitespace-pre-wrap break-words">{line.text}</span>
    </div>
  );
}

export default function ReadmeInspector({ readme }) {
  const [copied, setCopied] = useState(false);

  const markdown = readme?.suggested ?? "";
  const diff = readme?.diff ?? [];
  const words = markdown.split(/\s+/).filter(Boolean).length;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <aside className="flex min-h-0 min-w-0 flex-col gap-3">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-card">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">
              <span className="h-3 w-3 rounded-full bg-danger" />
              <span className="h-3 w-3 rounded-full bg-accent" />
              <span className="h-3 w-3 rounded-full bg-primary" />
            </div>
            <span className="flex items-center gap-1.5 text-xs text-muted">
              <FileText size={12} /> Markdown Live Inspector
            </span>
          </div>
          {readme && (
            <span className="flex items-center gap-1.5 rounded-full border border-accent/40 px-3 py-1 font-mono text-[11px] font-semibold text-accent">
              <Check size={12} /> Ready to push
            </span>
          )}
        </div>

        <div className="flex-1 overflow-auto py-3">
          {diff.length > 0 ? (
            diff.map((l, i) => <DiffLine key={i} line={l} />)
          ) : (
            <p className="px-4 py-6 text-center text-sm text-muted">
              No suggestion yet. Answer the Copilot's questions and the README will appear here.
            </p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={copy}
        disabled={!markdown}
        className="flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 font-serif text-lg font-medium text-white shadow-lg shadow-primary/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {copied ? <Check size={18} /> : <Copy size={18} />}
        {copied ? "Copied!" : "Copy Suggested README (Markdown)"}
      </button>

      <div className="flex items-center justify-between text-xs text-muted">
        <span>Format: CommonMark + GitHub Flavored</span>
        <span className="font-mono text-accent">
          Lines: {diff.length} | {words} words
        </span>
      </div>

      <div className="flex gap-3 rounded-xl border border-line bg-card p-4 text-xs leading-relaxed text-muted">
        <ShieldCheck size={16} className="mt-0.5 shrink-0 text-accent" />
        <p>
          Paste this markdown directly into your repo's <span className="font-semibold text-accent">README.md</span>.
          PortfolioX maintains strict zero-mutation guarantees and will never push commits automatically.
        </p>
      </div>
    </aside>
  );
}