import { useEffect, useRef, useState } from "react";
import { ArrowUpIcon, BotIcon, FileIcon, FolderIcon, LinkIcon, SlidersIcon, SparklesIcon, XIcon } from "./builderIcons";
import AttachMenu from "./AttachMenu";
import MessageBubble from "./MessageBubble";
import useDraft from "../../hooks/useDraft";

function PendingItem({ a, onRemove }) {
  const Icon = a.type === "folder" ? FolderIcon : a.type === "link" ? LinkIcon : FileIcon;
  return (
    <div className="relative">
      {a.type === "image" ? (
        <img src={a.url} alt={a.name} className="h-14 w-14 rounded-xl object-cover" />
      ) : (
        <div className="flex h-14 max-w-48 items-center gap-2 rounded-xl bg-card px-3 text-sm">
          <Icon size={16} className="shrink-0 text-accent" />
          <span className="truncate">{a.name}</span>
        </div>
      )}
      <button type="button" aria-label="Remove" onClick={() => onRemove(a)}
        className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-content text-main">
        <XIcon size={12} />
      </button>
    </div>
  );
}

export default function CoachChat({ messages, pending, quickReplies, onSend, onRetry, onOpenSettings }) {
  const [text, setText] = useDraft("chat", "");
  const [attachments, setAttachments] = useState([]);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, pending]);

  const submit = () => {
    const t = text.trim();
    if (pending || (!t && attachments.length === 0)) return;
    onSend({ text: t, attachments });
    setText("");
    setAttachments([]);
  };

  const removeAttachment = (a) => {
    if (a.type === "image") URL.revokeObjectURL(a.url);
    setAttachments((prev) => prev.filter((x) => x.id !== a.id));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <aside className="flex min-h-0 flex-col border-r border-line bg-card/30">
      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/30">
          <SparklesIcon size={22} />
        </span>
        <div className="min-w-0">
          <h2 className="font-serif text-lg font-semibold">Tell me what to change</h2>
          <p className="truncate text-sm text-muted">Portfolio Coach Chat • Live Auto-Tune</p>
        </div>
        <button type="button" onClick={onOpenSettings} aria-label="Coach settings"
          className="ml-auto text-muted transition hover:text-content">
          <SlidersIcon size={18} />
        </button>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto px-5 py-6">
        {messages.map((m) => <MessageBubble key={m.id} m={m} onRetry={onRetry} />)}

        {pending && (
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-accent">
              <BotIcon size={16} />
            </span>
            <div className="flex gap-1 rounded-2xl rounded-tl-md bg-card px-5 py-4">
              {[0, 1, 2].map((i) => (
                <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="flex flex-wrap gap-2 px-5 pb-4">
        {quickReplies.map((q) => (
          <button key={q} type="button" disabled={pending} onClick={() => onSend({ text: q, attachments: [] })}
            className="rounded-full border border-line bg-card px-4 py-2 text-sm transition hover:border-primary hover:text-primary disabled:opacity-50">
            {q}
          </button>
        ))}
      </div>

      <div className="p-5 pt-0">
        <div className="rounded-2xl border border-line bg-main p-4 focus-within:border-primary">
          {attachments.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-3">
              {attachments.map((a) => <PendingItem key={a.id} a={a} onRemove={removeAttachment} />)}
            </div>
          )}

          <textarea rows={2} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={handleKeyDown}
            placeholder="Ask your AI coach to reword, reorder, or restyle... (Press Enter to send)"
            className="w-full resize-none bg-transparent text-sm text-content outline-none placeholder:text-muted" />

          <div className="mt-2 flex items-center gap-3">
            <AttachMenu onAdd={(a) => setAttachments((prev) => [...prev, a])} />
            <span className="text-xs text-muted">Shift+Enter for newline</span>
            <button type="button" onClick={submit} aria-label="Send" disabled={pending}
              className="ml-auto flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white transition hover:brightness-110 disabled:opacity-50">
              <ArrowUpIcon size={18} />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}