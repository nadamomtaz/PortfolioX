import { BotIcon, CheckCircleIcon, FileIcon, FolderIcon, LinkIcon, UserIcon } from "./builderIcons";

export const formatSize = (b = 0) =>
  b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(1)} MB`;

function FileChip({ a, isUser }) {
  const Icon = a.type === "folder" ? FolderIcon : a.type === "link" ? LinkIcon : FileIcon;
  const sub = a.type === "folder" ? `${a.count} files` : a.type === "link" ? "Link" : formatSize(a.size);
  const body = (
    <div className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm ${isUser ? "bg-white/15" : "bg-main"}`}>
      <Icon size={18} className={isUser ? "text-white" : "text-accent"} />
      <div className="min-w-0">
        <p className="truncate font-medium">{a.name}</p>
        <p className={`text-xs ${isUser ? "text-white/70" : "text-muted"}`}>{sub}</p>
      </div>
    </div>
  );
  return a.type === "link" ? <a href={a.url} target="_blank" rel="noreferrer">{body}</a> : body;
}

export default function MessageBubble({ m, onRetry }) {
  const isUser = m.role === "user";
  const attachments = m.attachments ?? [];
  const images = attachments.filter((a) => a.type === "image");
  const others = attachments.filter((a) => a.type !== "image");

  return (
    <div className={`flex flex-col gap-1.5 ${isUser ? "items-end" : "items-start"}`}>
      <div className={`flex w-full items-start gap-2 ${isUser ? "flex-row-reverse" : ""}`}>
        <span className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
          isUser ? "bg-line text-muted" : "bg-primary/15 text-accent"
        }`}>
          {isUser ? <UserIcon size={16} /> : <BotIcon size={16} />}
        </span>

        <div className={`max-w-[85%] space-y-3 rounded-2xl px-5 py-4 text-[15px] leading-relaxed ${
          isUser ? "rounded-tr-md bg-primary text-white" : "rounded-tl-md bg-card text-content"
        }`}>
          {images.length > 0 && (
            <div className={`grid gap-2 ${images.length > 1 ? "grid-cols-2" : ""}`}>
              {images.map((a) => (
                <a key={a.id} href={a.url} target="_blank" rel="noreferrer">
                  <img src={a.url} alt={a.name} className="max-h-52 w-full rounded-xl object-cover" />
                </a>
              ))}
            </div>
          )}
          {others.map((a) => <FileChip key={a.id} a={a} isUser={isUser} />)}
          {m.text && <p className="whitespace-pre-wrap">{m.text}</p>}

          {m.applied && (
            <div className="flex items-center gap-2 rounded-xl bg-main px-4 py-3 text-sm text-accent">
              <CheckCircleIcon size={16} /> {m.applied}
            </div>
          )}
          {m.followUp && <p className="text-sm text-muted">{m.followUp}</p>}
        </div>
      </div>

      <span className="px-11 font-mono text-[11px] tracking-wider text-muted">
        {m.status === "sending" ? (
          "Sending…"
        ) : m.status === "error" ? (
          <>Failed to send · <button type="button" onClick={() => onRetry(m.id)} className="text-accent underline">Retry</button></>
        ) : (
          m.time
        )}
      </span>
    </div>
  );
}