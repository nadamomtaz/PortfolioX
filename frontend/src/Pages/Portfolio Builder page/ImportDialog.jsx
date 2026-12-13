import { useEffect, useRef, useState } from "react";
import useDraft from "../../hooks/useDraft";

const MAX_BYTES = 5 * 1024 * 1024;

export default function ImportDialog({ open, onClose, onImport, importing, error }) {
  const [github, setGithub] = useDraft("import-github", "");
  const [file, setFile] = useState(null);
  const [localError, setLocalError] = useState("");
  const fileRef = useRef(null);

  useEffect(() => {
    if (open) setLocalError("");
  }, [open]);

  if (!open) return null;

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!f.name.toLowerCase().endsWith(".pdf")) {
      setLocalError("Please choose a PDF file.");
      return;
    }
    if (f.size > MAX_BYTES) {
      setLocalError("The PDF is larger than 5 MB.");
      return;
    }
    setLocalError("");
    setFile(f);
  };

  const canSubmit = !importing && (github.trim() || file);

  const submit = (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    onImport({ github: github.trim(), file });
  };

  const shownError = localError || error;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4"
      onClick={() => !importing && onClose()}
    >
      <form
        onSubmit={submit}
        className="w-full max-w-md rounded-2xl border border-line bg-card p-6 font-sans text-content shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-serif text-xl font-semibold">Build from your sources</h3>
        <p className="mt-2 text-sm text-muted">
          Add one or both. Anything you already wrote is kept, and the import only
          fills in what is missing.
        </p>

        <label className="mt-5 block text-sm">
          <span className="mb-1 block text-muted">GitHub username or profile link</span>
          <input
            value={github}
            onChange={(e) => setGithub(e.target.value)}
            placeholder="github.com/your-username"
            disabled={importing}
            className="w-full rounded-lg border border-line bg-main px-3 py-2 text-sm text-content outline-none placeholder:text-muted focus:border-primary"
          />
        </label>

        <div className="mt-4 text-sm">
          <span className="mb-1 block text-muted">LinkedIn profile PDF</span>
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf,.pdf"
            hidden
            onChange={pickFile}
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={importing}
              onClick={() => fileRef.current?.click()}
              className="rounded-lg border border-line bg-main px-3 py-2 text-sm transition hover:border-primary disabled:opacity-50"
            >
              {file ? "Change PDF" : "Choose PDF"}
            </button>
            <span className="min-w-0 flex-1 truncate text-xs text-muted">
              {file ? file.name : "No file selected"}
            </span>
            {file && !importing && (
              <button
                type="button"
                onClick={() => setFile(null)}
                className="text-xs text-muted hover:text-danger"
              >
                Remove
              </button>
            )}
          </div>
          <p className="mt-2 text-xs text-muted">
            On LinkedIn: open your profile, then More, then Save to PDF.
          </p>
        </div>

        <p className="mt-4 text-xs text-muted">
          Your public GitHub data and the PDF are sent to Google Gemini to build the
          portfolio. The PDF is not stored on our servers.
        </p>

        {shownError && <p className="mt-3 text-sm text-danger">{shownError}</p>}
        {importing && (
          <p className="mt-3 text-sm text-accent">
            Reading your sources... this can take up to 40 seconds.
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={importing}
            className="rounded-lg border border-line px-4 py-2 text-sm text-muted transition hover:text-content disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!canSubmit}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {importing ? "Importing..." : "Build my portfolio"}
          </button>
        </div>
      </form>
    </div>
  );
}