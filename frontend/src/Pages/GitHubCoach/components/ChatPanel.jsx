import { useEffect, useRef, useState } from "react";
import { Bot, Code2, FileText, Paperclip, RefreshCw, Send, Sparkles, X, AlertCircle } from "lucide-react";

const formatSize = (b = 0) => (b < 1024 * 1024 ? `${Math.round(b / 1024)} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);
const initials = (name = "") => name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

function Attachment({ a }) {
  if (a.type === "image") {
    return (
      <a href={a.url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-xl border border-line">
        <img src={a.url} alt={a.name} className="max-h-56 max-w-full object-cover" />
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
      className={`max-w-[85%] space-y-3 rounded-2xl border p-5 text-sm leading-relaxed ${
        m.failed ? "border-danger/50 bg-danger/10" : "border-line bg-card"
      } ${m.pending ? "opacity-60" : ""}`}
    >
      {m.content && <p className="whitespace-pre-wrap break-words">{m.content}</p>}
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
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-content/10 text-xs font-semibold">
          {initials(user?.name)}
        </div>
      </div>
    );
  }
  return (
    <div className="flex gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-card text-accent">
        <Code2 size={14} />
      </div>
      {bubble}
    </div>
  );
}

export default function ChatPanel({ repo, user, messages, sending, onSend, onReload }) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState([]);
  const fileInput = useRef(null);
  const endRef = useRef(null);

  // سكرول لآخر رسالة لما تتضاف رسالة جديدة
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, sending]);

  const canSend = !sending && (text.trim() || files.length > 0);

  const submit = () => {
    if (!canSend) return;
    onSend({ text: text.trim(), files });
    setText("");
    setFiles([]);
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const addFiles = (e) => {
    setFiles((prev) => [...prev, ...Array.from(e.target.files)]);
    e.target.value = ""; // عشان نقدر نختار نفس الملف تاني
  };

  return (
    <section className="flex min-h-0 min-w-0 flex-col gap-5">
      <header className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white">
            <Bot size={20} />
          </div>
          <div>
            <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
              README Copilot <span className="h-2 w-2 rounded-full bg-accent" />
            </h2>
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted">
              {repo?.step ?? "Analyzing AST & repo structure"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onReload}
          aria-label="Reload"
          className="rounded-lg border border-line bg-card p-2 text-muted transition hover:text-content"
        >
          <RefreshCw size={16} />
        </button>
      </header>

      {/* الرسايل */}
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto pr-1">
        {messages.map((m) => (
          <Message key={m.id} m={m} user={user} />
        ))}

        {sending && (
          <div className="flex gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-card text-primary">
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

      {/* الكتابة + المرفقات */}
      <div className="rounded-2xl border border-line bg-card p-3">
        {files.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {files.map((f, i) => (
              <span
                key={`${f.name}-${i}`}
                className="flex items-center gap-2 rounded-lg border border-line bg-main px-3 py-1.5 text-xs"
              >
                <span className="max-w-40 truncate">{f.name}</span>
                <button
                  type="button"
                  aria-label={`Remove ${f.name}`}
                  onClick={() => setFiles((p) => p.filter((_, idx) => idx !== i))}
                  className="text-muted hover:text-content"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="flex items-end gap-2">
          <input ref={fileInput} type="file" multiple hidden onChange={addFiles} />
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
            placeholder="Answer the Copilot or ask for a change…"
            className="max-h-40 min-h-10 flex-1 resize-none bg-transparent py-2.5 text-sm outline-none placeholder:text-muted"
          />

          <button
            type="button"
            onClick={submit}
            disabled={!canSend}
            aria-label="Send"
            className="rounded-xl bg-primary p-2.5 text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}