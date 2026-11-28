import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Bot,
  Check,
  Code2,
  Copy,
  FileText,
  Paperclip,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  X,
} from "lucide-react";

const formatSize = (b = 0) =>
  b < 1024 * 1024
    ? `${Math.round(b / 1024)} KB`
    : `${(b / (1024 * 1024)).toFixed(1)} MB`;

const initials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "U";

function Attachment({ a }) {
  if (a.type === "image") {
    return (
      <a
        href={a.url}
        target="_blank"
        rel="noreferrer"
        className="block overflow-hidden rounded-xl border border-line"
      >
        <img
          src={a.url}
          alt={a.name}
          className="max-h-36 max-w-full object-cover"
        />
      </a>
    );
  }
  return (
    <a
      href={a.url}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-3 rounded-xl border border-line bg-main px-3 py-2 text-xs transition hover:border-primary"
    >
      <FileText size={16} className="text-accent" />
      <span className="min-w-0 flex-1 truncate">{a.name}</span>
      <span className="text-muted">{formatSize(a.size)}</span>
    </a>
  );
}

function Message({ m, user }) {
  const isUser = m.role === "user";
  const bubble = (
    <div
      className={`max-w-[85%] space-y-3 rounded-2xl border p-4 text-sm leading-relaxed ${
        m.failed
          ? "border-danger/50 bg-danger/10"
          : isUser
          ? "border-line bg-card/90 text-content"
          : "border-line bg-card text-content"
      } ${m.pending ? "opacity-60" : ""}`}
    >
      {m.content && (
        <p className="whitespace-pre-wrap break-words">{m.content}</p>
      )}
      {m.attachments?.length > 0 && (
        <div className="flex flex-col gap-2">
          {m.attachments.map((a) => (
            <Attachment key={a.id} a={a} />
          ))}
        </div>
      )}
      {m.failed && (
        <p className="flex items-center gap-1.5 text-xs text-danger">
          <AlertCircle size={12} /> {m.error || "Failed to send"}
        </p>
      )}
    </div>
  );

  if (isUser) {
    return (
      <div className="flex items-end justify-end gap-3">
        {bubble}
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-content/10 text-xs font-semibold">
          {initials(user?.name || "User")}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-card text-accent">
        <Code2 size={15} />
      </div>
      {bubble}
    </div>
  );
}

export default function ChatPanel({
  repo,
  user,
  messages = [],
  sending,
  onSend,
  onReload,
}) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState([]);
  const [copiedTagline, setCopiedTagline] = useState(false);
  const fileInput = useRef(null);
  const endRef = useRef(null);

  const repoName = repo?.name || "repository";
  const pitchTagline = `Production-ready ${repoName} with clear architecture, setup steps, and recruiter-focused documentation.`;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, sending]);

  const canSend = !sending && (text.trim() || files.length > 0);

  const submit = (overrideText) => {
    const finalText =
      typeof overrideText === "string" ? overrideText.trim() : text.trim();
    if (sending || (!finalText && files.length === 0)) return;
    onSend?.({ text: finalText, files });
    if (typeof overrideText !== "string") {
      setText("");
    }
    setFiles([]);
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    } else if (e.key === "Tab" && !text.trim()) {
      e.preventDefault();
      setText(
        "Rewrite the README with a strong value proposition, quickstart steps, and architecture overview."
      );
    }
  };

  const addFiles = (e) => {
    setFiles((prev) => [...prev, ...Array.from(e.target.files || [])]);
    e.target.value = "";
  };

  const copyTagline = () => {
    navigator.clipboard?.writeText(pitchTagline).catch(() => {});
    setCopiedTagline(true);
    setTimeout(() => setCopiedTagline(false), 1800);
  };

  return (
    <section className="flex min-h-[620px] min-w-0 flex-col justify-between gap-4 rounded-2xl border border-line bg-card/50 p-5">
      <div className="flex min-h-0 flex-1 flex-col gap-5">
        <header className="flex items-center justify-between border-b border-line/60 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white shadow-md shadow-primary/25">
              <Bot size={20} />
            </div>
            <div>
              <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
                README Copilot
                <span className="h-2 w-2 rounded-full bg-accent" />
              </h2>
              <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
                {repo?.step || "ANALYZING AST & REPO STRUCTURE"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onReload}
            aria-label="Reload"
            className="rounded-lg border border-line bg-card p-2 text-muted transition hover:border-primary hover:text-content"
          >
            <RefreshCw size={16} />
          </button>
        </header>

        {}
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pr-1">
          {messages.length === 0 ? (
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-card text-accent">
                <Code2 size={15} />
              </div>
              <div className="max-w-[88%] space-y-2 rounded-2xl border border-line bg-card p-4 text-sm leading-relaxed">
                <p>
                  I reviewed <span className="font-medium text-content">{repoName}</span>.
                  What core problem does this project solve, and how can a reviewer run it quickly?
                </p>
              </div>
            </div>
          ) : (
            messages.map((m) => <Message key={m.id} m={m} user={user} />)
          )}

          {messages.length <= 2 && (
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/40 bg-primary/15 text-primary">
                <Sparkles size={15} />
              </div>
              <div className="max-w-[92%] space-y-3 rounded-2xl border border-line bg-card p-4 text-sm leading-relaxed">
                <p className="text-muted">
                  Strong value proposition helps recruiters understand your work within seconds.
                  Here is a starter tagline and quick actions you can apply right away:
                </p>

                <div className="rounded-xl border border-line/80 bg-main/80 p-3.5">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
                    Recommended Pitch Header
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-content">
                    "{pitchTagline}"
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={copyTagline}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-white transition hover:brightness-110"
                  >
                    {copiedTagline ? <Check size={14} /> : <Copy size={14} />}
                    {copiedTagline ? "Copied Tagline" : "Copy Header Tagline"}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      submit(
                        `Add a clear Quickstart and Setup section for ${repoName} with install and run commands.`
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-main px-3 py-2 text-xs text-content transition hover:border-primary"
                  >
                    <Plus size={14} /> Add Setup & Run Section
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      submit(
                        `Add an Architecture & Key Features overview for ${repoName} tailored for technical recruiters.`
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-main px-3 py-2 text-xs text-muted transition hover:border-primary hover:text-content"
                  >
                    Architecture Overview
                  </button>
                </div>
              </div>
            </div>
          )}

          {sending && (
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-card text-primary">
                <Sparkles size={14} className="animate-pulse" />
              </div>
              <div className="flex items-center gap-1.5 rounded-2xl border border-line bg-card px-5 py-4">
                <span className="h-2 w-2 animate-bounce rounded-full bg-muted [animation-delay:-0.3s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-muted [animation-delay:-0.15s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-muted" />
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>
      </div>

      {}
      <div className="space-y-2">
        <div className="rounded-2xl border border-line bg-card p-3 transition focus-within:border-primary/60">
          {files.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {files.map((f, i) => (
                <span
                  key={`${f.name}-${i}`}
                  className="flex items-center gap-2 rounded-lg border border-line bg-main px-3 py-1.5 text-xs"
                >
                  <span className="max-w-40 truncate">{f.name}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${f.name}`}
                    onClick={() =>
                      setFiles((p) => p.filter((_, idx) => idx !== i))
                    }
                    className="text-muted hover:text-content"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="flex items-end gap-2">
            <input
              ref={fileInput}
              type="file"
              multiple
              hidden
              onChange={addFiles}
            />
            <button
              type="button"
              aria-label="Attach files"
              onClick={() => fileInput.current?.click()}
              className="rounded-lg p-2.5 text-muted transition hover:text-content"
            >
              <Paperclip size={18} />
            </button>

            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={onKeyDown}
              rows={1}
              placeholder="Ask coach to rewrite for enterprise recruiters, add setup steps, or explain structure..."
              className="max-h-40 min-h-10 flex-1 resize-none bg-transparent py-2.5 text-sm text-content outline-none placeholder:text-muted"
            />

            <button
              type="button"
              onClick={() => submit()}
              disabled={!canSend}
              aria-label="Send"
              className="rounded-xl bg-primary p-2.5 text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={18} />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between px-1 text-[11px] text-muted">
          <span>AI outputs formatted Markdown with syntax highlighting</span>
          <span>Tab ↵ for prompt suggestions</span>
        </div>
      </div>
    </section>
  );
}