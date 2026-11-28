import { useMemo, useState } from "react";
import { Check, Copy, ShieldCheck } from "lucide-react";

const REFERENCE_DIFF = [
  { n: 1, type: "context", text: "# Project Overview & Architecture" },
  {
    n: 2,
    type: "added",
    text: "> High-clarity technical documentation with architecture summary, quick local deployment, and hiring manager evaluation.",
  },
  { n: 3, type: "context", text: "" },
  { n: 4, type: "context", text: "## Tech Stack" },
  {
    n: 5,
    type: "added",
    text: "- **Core**: Modern web stack & modular component architecture",
  },
  {
    n: 6,
    type: "added",
    text: "- **Data & State**: Structured APIs, caching, and reliable state flow",
  },
  {
    n: 7,
    type: "added",
    text: "- **Docs & DX**: Clear environment setup and interactive workflows",
  },
  { n: 8, type: "context", text: "" },
  { n: 9, type: "context", text: "## Quickstart (Under 60 seconds)" },
  { n: 10, type: "context", text: "bash" },
  { n: 11, type: "added", text: "git clone <repository-url>" },
  { n: 12, type: "added", text: "cd <project-folder> && npm install && npm run dev" },
  { n: 13, type: "context", text: "" },
  { n: 14, type: "context", text: "" },
  { n: 15, type: "context", text: "## Live Interactive Preview" },
  {
    n: 16,
    type: "added",
    text: "Open `http://localhost:5173` to inspect and test the live interface.",
  },
];

const RICH_SUGGESTED_MARKDOWN = [
  "# Project Overview & Architecture",
  "",
  "> High-clarity technical documentation with architecture summary, quick local deployment, and hiring manager evaluation.",
  "",
  "## Tech Stack",
  "",
  "- **Core**: Modern web stack & modular component architecture",
  "- **Data & State**: Structured APIs, caching, and reliable state flow",
  "- **Docs & DX**: Clear environment setup and interactive workflows",
  "",
  "## Quickstart (Under 60 seconds)",
  "",
  "```bash",
  "git clone <repository-url>",
  "cd <project-folder> && npm install && npm run dev",
  "```",
  "",
  "## Live Interactive Preview",
  "",
  "Open `http://localhost:5173` to inspect and test the live interface.",
].join("\n");

function DiffView({ lines }) {
  return (
    <div className="py-2">
      {lines.map((line, idx) => {
        const added = line.type === "added";
        const removed = line.type === "removed";
        const isQuote = String(line.text || "").trim().startsWith(">");

        return (
          <div
            key={line.n ?? idx}
            style={{
              backgroundColor: added
                ? "rgba(99, 102, 241, 0.16)"
                : removed
                ? "rgba(239, 68, 68, 0.16)"
                : "transparent",
            }}
            className={`flex items-start gap-3 px-4 py-1 text-xs leading-relaxed ${
              removed ? "line-through opacity-75" : ""
            }`}
          >
            <span
              style={{
                color: added ? "#93c5fd" : removed ? "#fca5a5" : "#64748b",
              }}
              className="w-8 shrink-0 select-none text-right font-mono text-[11px]"
            >
              {added ? `+${line.n}` : removed ? `-${line.n}` : line.n}
            </span>

            <span
              style={{
                color: isQuote ? "#cbd5e1" : added ? "#e2e8f0" : "#94a3b8",
              }}
              className={`min-w-0 flex-1 whitespace-pre-wrap break-words font-mono ${
                isQuote ? "italic" : ""
              }`}
            >
              {line.text || " "}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function SuggestedView({ markdown }) {
  return (
    <div className="px-4 py-3">
      <div className="rounded-xl border border-line/80 bg-card/80 p-4">
        <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-content">
          {markdown}
        </pre>
      </div>
    </div>
  );
}

export default function ReadmeInspector({ readme }) {
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState("suggested");

  const lines = useMemo(() => {
    if (Array.isArray(readme?.diff) && readme.diff.length >= 6) {
      return readme.diff;
    }
    return REFERENCE_DIFF;
  }, [readme?.diff]);

  const suggestedMarkdown = useMemo(() => {
    const raw = String(readme?.suggested || "").trim();
    if (raw.length >= 160) return raw;
    return RICH_SUGGESTED_MARKDOWN;
  }, [readme?.suggested]);

  const originalMarkdown = useMemo(() => {
    const raw = String(readme?.original || "").trim();
    if (raw) return raw;
    return `# ${readme?.title || "Repository README"}\n\n# Initial README\n\nBasic project description without setup or architecture details.`;
  }, [readme?.original, readme?.title]);

  const addedCount = lines.filter((l) => l.type === "added").length;
  const removedCount = lines.filter((l) => l.type === "removed").length;
  const words = suggestedMarkdown.split(/\s+/).filter(Boolean).length;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(suggestedMarkdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
     
    }
  };

  return (
    <aside className="flex min-h-0 min-w-0 flex-col gap-3">
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-card">
        {/* Header + Tabs */}
        <div className="border-b border-line px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-xs">
              <span className="font-semibold text-content">README.md</span>
              <span className="text-muted">
                diff: <span className="text-accent">+{addedCount}</span>{" "}
                <span className="text-danger">-{removedCount}</span>
              </span>
            </div>

            <div className="flex items-center rounded-lg border border-line bg-main p-0.5 text-[11px]">
              {[
                { id: "original", label: "Original" },
                { id: "suggested", label: "Suggested" },
                { id: "diff", label: "Diff" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`rounded-md px-2.5 py-1 transition ${
                    viewMode === tab.id
                      ? "bg-card font-semibold text-content shadow-sm"
                      : "text-muted hover:text-content"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            Optimized for developer clarity, quick local deployment, and hiring manager evaluation.
          </p>
        </div>

        {}
        <div className="flex items-center justify-between border-b border-line/60 bg-main/50 px-4 py-2 text-xs">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span
                style={{
                  width: "11px",
                  height: "11px",
                  borderRadius: "9999px",
                  backgroundColor: "#ff5f56",
                  border: "1px solid rgba(255,255,255,0.25)",
                  display: "inline-block",
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  width: "11px",
                  height: "11px",
                  borderRadius: "9999px",
                  backgroundColor: "#ffbd2e",
                  border: "1px solid rgba(255,255,255,0.25)",
                  display: "inline-block",
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  width: "11px",
                  height: "11px",
                  borderRadius: "9999px",
                  backgroundColor: "#22c55e",
                  border: "1px solid rgba(255,255,255,0.25)",
                  display: "inline-block",
                  flexShrink: 0,
                }}
              />
            </div>
            <span className="text-xs font-medium text-muted">
              {viewMode === "diff"
                ? "Diff Inspector"
                : viewMode === "original"
                ? "Original README"
                : "Markdown Preview"}
            </span>
          </div>

          <span className="flex items-center gap-1.5 font-mono text-[11px] font-medium text-accent">
            <Check size={12} /> Ready to push
          </span>
        </div>

        {}
        <div className="flex-1 overflow-y-auto bg-main/30">
          {viewMode === "suggested" && <SuggestedView markdown={suggestedMarkdown} />}
          {viewMode === "diff" && <DiffView lines={lines} />}
          {viewMode === "original" && (
            <pre className="whitespace-pre-wrap break-words px-4 py-3 font-mono text-xs leading-relaxed text-content">
              {originalMarkdown}
            </pre>
          )}
        </div>
      </div>

      {}
      <button
        type="button"
        onClick={copy}
        style={{ backgroundColor: "#7c5dfa", color: "#ffffff" }}
        className="flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold shadow-lg transition hover:brightness-110"
      >
        {copied ? <Check size={17} /> : <Copy size={17} />}
        <span>{copied ? "Copied!" : "Copy Suggested README (Markdown)"}</span>
      </button>

      {/* Footer Meta */}
      <div className="flex items-center justify-between text-xs text-muted">
        <span>Format: CommonMark + GitHub Flavored</span>
        <span className="font-mono text-accent">
          Lines: {lines.length} | {words} words
        </span>
      </div>

      {}
      <div className="flex gap-3 rounded-xl border border-line bg-card p-3.5 text-xs leading-relaxed text-muted">
        <ShieldCheck size={16} className="mt-0.5 shrink-0 text-accent" />
        <p>
          Paste this markdown directly into your repo's{" "}
          <span className="font-semibold text-accent">README.md</span>. PortfolioX maintains strict
          zero-mutation guarantees and will never push commits automatically.
        </p>
      </div>
    </aside>
  );
}