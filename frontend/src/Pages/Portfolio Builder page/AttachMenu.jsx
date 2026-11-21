import { useEffect, useRef, useState } from "react";
import { FileIcon, FolderIcon, ImageIcon, LinkIcon, PlusIcon } from "./builderIcons";

const uid = () => crypto.randomUUID();

export default function AttachMenu({ onAdd }) {
  const [open, setOpen] = useState(false);
  const [linkMode, setLinkMode] = useState(false);
  const [url, setUrl] = useState("");
  const boxRef = useRef(null);
  const imageRef = useRef(null);
  const fileRef = useRef(null);
  const folderRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
        setLinkMode(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const finish = (e) => {
    e.target.value = ""; // عشان يقدر يختار نفس الملف تاني
    setOpen(false);
  };

  const pickFiles = (type) => (e) => {
    [...e.target.files].forEach((file) =>
      onAdd({
        id: uid(), type, name: file.name, size: file.size, file,
        url: type === "image" ? URL.createObjectURL(file) : undefined,
      })
    );
    finish(e);
  };

  const pickFolder = (e) => {
    const files = [...e.target.files];
    if (files.length) {
      onAdd({
        id: uid(), type: "folder",
        name: files[0].webkitRelativePath.split("/")[0],
        count: files.length,
        size: files.reduce((s, f) => s + f.size, 0),
        files,
      });
    }
    finish(e);
  };

  const addLink = (e) => {
    e.preventDefault();
    const value = url.trim();
    if (!value) return;
    const full = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    onAdd({ id: uid(), type: "link", name: full.replace(/^https?:\/\//i, ""), url: full });
    setUrl("");
    setLinkMode(false);
    setOpen(false);
  };

  const items = [
    { label: "Add image", Icon: ImageIcon, run: () => imageRef.current.click() },
    { label: "Add file", Icon: FileIcon, run: () => fileRef.current.click() },
    { label: "Add folder", Icon: FolderIcon, run: () => folderRef.current.click() },
    { label: "Add link", Icon: LinkIcon, run: () => setLinkMode(true) },
  ];

  return (
    <div ref={boxRef} className="relative">
      <button type="button" aria-label="Attach" onClick={() => setOpen((o) => !o)}
        className={`flex h-9 w-9 items-center justify-center rounded-lg border text-muted transition hover:border-primary hover:text-content ${
          open ? "border-primary text-content" : "border-line"
        }`}>
        <PlusIcon size={18} />
      </button>

      {open && (
        <div className="absolute bottom-full left-0 z-30 mb-2 w-64 rounded-2xl border border-line bg-card p-2 shadow-xl">
          {linkMode ? (
            <form onSubmit={addLink} className="flex gap-2 p-1">
              <input autoFocus value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Paste a link..."
                className="min-w-0 flex-1 rounded-lg border border-line bg-main px-3 py-2 text-sm text-content outline-none placeholder:text-muted focus:border-primary" />
              <button type="submit" className="rounded-lg bg-primary px-3 text-sm text-white">Add</button>
            </form>
          ) : (
            items.map(({ label, Icon, run }) => (
              <button key={label} type="button" onClick={run}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-content transition hover:bg-main">
                <Icon size={16} className="text-accent" /> {label}
              </button>
            ))
          )}
        </div>
      )}

      <input ref={imageRef} type="file" accept="image/*" multiple hidden onChange={pickFiles("image")} />
      <input ref={fileRef} type="file" multiple hidden onChange={pickFiles("file")} />
      <input ref={folderRef} type="file" webkitdirectory="true" multiple hidden onChange={pickFolder} />
    </div>
  );
}