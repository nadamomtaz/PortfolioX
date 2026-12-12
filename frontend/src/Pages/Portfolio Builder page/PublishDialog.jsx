import { useState } from "react";

export default function PublishDialog({
  open,
  onClose,
  info,
  publishing,
  error,
  onPublish,
  onUnpublish,
}) {
  const [copied, setCopied] = useState(false);
  if (!open) return null;

  const url = info.slug ? `${window.location.origin}/p/${info.slug}` : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // المتصفح منع النسخ
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-line bg-card p-6 font-sans text-content shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-serif text-xl font-semibold">Publish your portfolio</h3>

        {info.published ? (
          <>
            <p className="mt-2 text-sm text-muted">
              Your portfolio is live. Anyone with this link can open it.
            </p>

            <div className="mt-4 flex items-center gap-2 rounded-xl border border-line bg-main px-3 py-2">
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="min-w-0 flex-1 truncate font-mono text-xs text-accent hover:underline"
              >
                {url}
              </a>
              <button
                type="button"
                onClick={copy}
                className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-white hover:brightness-110"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>

            <p className="mt-3 text-xs text-muted">
              The public page is a snapshot. After you edit, publish again to update it.
            </p>
          </>
        ) : (
          <p className="mt-2 text-sm text-muted">
            Publishing creates a public page that anyone with the link can open.
            It shows everything in your portfolio, including the contact details
            you entered.
          </p>
        )}

        {error && <p className="mt-3 text-sm text-danger">{error}</p>}

        <div className="mt-5 flex flex-wrap justify-end gap-2">
          {info.published && (
            <button
              type="button"
              onClick={onUnpublish}
              disabled={publishing}
              className="rounded-lg border border-line px-4 py-2 text-sm text-muted transition hover:text-danger disabled:opacity-50"
            >
              Unpublish
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-line px-4 py-2 text-sm text-muted transition hover:text-content"
          >
            Close
          </button>
          <button
            type="button"
            onClick={onPublish}
            disabled={publishing}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:brightness-110 disabled:opacity-50"
          >
            {publishing
              ? "Publishing..."
              : info.published
              ? "Update published version"
              : "Publish"}
          </button>
        </div>
      </div>
    </div>
  );
}