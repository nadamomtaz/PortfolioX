import { useEffect, useState } from "react";
import { CodeIcon, GripIcon, InfoIcon, PlusIcon, SaveIcon, TrashIcon, XIcon } from "./builderIcons";
import useDraft from "../../hooks/useDraft";

const inputCls =
  "w-full rounded-lg border border-line bg-main px-3 py-2 text-sm text-content outline-none placeholder:text-muted focus:border-primary";
const SECTIONS = {
  projects: {
    title: "Projects", hint: "Reorder cards to change canvas layout", secondary: "link",
    fields: [
      { name: "title", label: "Project name" },
      { name: "subtitle", label: "Tagline" },
      { name: "period", label: "Period", placeholder: "2024 — 2025" },
      { name: "link", label: "Repo / demo link", placeholder: "github.com/you/project" },
      { name: "description", label: "Description", multiline: true },
    ],
  },
  experience: {
    title: "Experience", hint: "Add your work history", secondary: "company",
    fields: [
      { name: "title", label: "Job title" },
      { name: "company", label: "Company" },
      { name: "period", label: "Period", placeholder: "Jan 2023 — Present" },
      { name: "description", label: "What did you do?", multiline: true },
    ],
  },
  education: {
    title: "Education", hint: "Add your education", secondary: "degree",
    fields: [
      { name: "title", label: "School / University" },
      { name: "degree", label: "Degree / Field" },
      { name: "period", label: "Period", placeholder: "2019 — 2023" },
    ],
  },
};

function EntryForm({ draftKey, fields, onAdd, onCancel }) {
  const empty = Object.fromEntries(fields.map((f) => [f.name, ""]));
  const [v, setV] = useDraft(draftKey, empty);

  const submit = (e) => {
    e.preventDefault();
    if (!v[fields[0].name].trim()) return;
    onAdd({ id: crypto.randomUUID(), ...v });
    setV(empty);
  };

  const cancel = () => {
    setV(empty);
    onCancel();
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border border-line bg-card p-5">
      {fields.map((f) => (
        <label key={f.name} className="block text-sm">
          <span className="mb-1 block text-muted">{f.label}</span>
          {f.multiline ? (
            <textarea rows={3} value={v[f.name]} placeholder={f.placeholder}
              onChange={(e) => setV({ ...v, [f.name]: e.target.value })} className={`${inputCls} resize-none`} />
          ) : (
            <input value={v[f.name]} placeholder={f.placeholder}
              onChange={(e) => setV({ ...v, [f.name]: e.target.value })} className={inputCls} />
          )}
        </label>
      ))}
      <div className="flex gap-2 pt-1">
        <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:brightness-110">Add</button>
        <button type="button" onClick={cancel} className="rounded-lg border border-line px-4 py-2 text-sm text-muted hover:text-content">Cancel</button>
      </div>
    </form>
  );
}

function EditForm({ fields, item, onSave, onCancel }) {
  const [v, setV] = useState(item);
  const submit = (e) => {
    e.preventDefault();
    if (String(v[fields[0].name] ?? "").trim()) onSave(v);
  };
  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border border-line bg-card p-5">
      {fields.map((f) => {
        const Field = f.multiline ? "textarea" : "input";
        return (
          <label key={f.name} className="block text-sm">
            <span className="mb-1 block text-muted">{f.label}</span>
            <Field rows={f.multiline ? 4 : undefined} value={v[f.name] ?? ""}
              onChange={(e) => setV({ ...v, [f.name]: e.target.value })} className={inputCls} />
          </label>
        );
      })}
      <div className="flex gap-2 pt-1">
        <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white">Save</button>
        <button type="button" onClick={onCancel} className="rounded-lg border border-line px-4 py-2 text-sm text-muted">Cancel</button>
      </div>
    </form>
  );
}

function EntryList({ config, items, onChange }) {
  const [adding, setAdding] = useDraft(`${config.title}:adding`, false);
  const [editingId, setEditingId] = useState(null);
  const [from, setFrom] = useState(null);
  const [over, setOver] = useState(null);

  const drop = () => {
    if (from !== null && over !== null && from !== over) {
      const next = [...items];
      const [moved] = next.splice(from, 1);
      next.splice(over, 0, moved);
      onChange(next);
    }
    setFrom(null);
    setOver(null);
  };

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-serif text-xl font-semibold">{config.title}</h3>
          <p className="mt-1 text-sm text-muted">{config.hint}</p>
        </div>
        <button type="button" onClick={() => setAdding(true)}
          className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-white hover:brightness-110">
          <PlusIcon size={14} /> Add
        </button>
      </div>

      {adding && (
        <EntryForm draftKey={`${config.title}:form`} fields={config.fields} onCancel={() => setAdding(false)}
          onAdd={(entry) => { onChange([...items, entry]); setAdding(false); }} />
      )}

      <ul className="space-y-3">
        {items.map((it, i) => it.id === editingId ? (
          <li key={it.id}>
            <EditForm fields={config.fields} item={it} onCancel={() => setEditingId(null)}
              onSave={(entry) => {
                onChange(items.map((x) => (x.id === entry.id ? entry : x)));
                setEditingId(null);
              }} />
          </li>
        ) : (
          <li key={it.id} draggable
            onDragStart={() => setFrom(i)}
            onDragOver={(e) => { e.preventDefault(); setOver(i); }}
            onDrop={drop}
            onDragEnd={() => { setFrom(null); setOver(null); }}
            className={`flex items-start gap-3 rounded-2xl border border-line bg-card p-5 transition ${
              from === i ? "opacity-40" : "hover:border-primary/50"
            }`}>
            <span className="mt-1 cursor-grab text-muted active:cursor-grabbing"><GripIcon size={16} /></span>
            <div className="min-w-0 flex-1">
              <h4 className="font-serif text-lg font-semibold leading-snug">{it.title}</h4>
              <p className="mt-1 truncate text-sm text-muted">
                {[it[config.secondary], it.period].filter(Boolean).join(" · ")}
              </p>
            </div>
            <button type="button" onClick={() => setEditingId(it.id)}
              className="text-xs text-muted transition hover:text-primary">
              Edit
            </button>
            <button type="button" aria-label={`Delete ${it.title}`}
              onClick={() => onChange(items.filter((x) => x.id !== it.id))}
              className="text-muted transition hover:text-red-400">
              <TrashIcon size={16} />
            </button>
          </li>
        ))}
        {items.length === 0 && !adding && <p className="text-sm text-muted">Nothing here yet.</p>}
      </ul>
    </>
  );
}

function SkillsEditor({ skills, onChange }) {
  const [value, setValue] = useDraft("skill", "");
  const add = (e) => {
    e.preventDefault();
    const s = value.trim();
    if (s && !skills.includes(s)) onChange([...skills, s]);
    setValue("");
  };
  return (
    <>
      <div>
        <h3 className="font-serif text-xl font-semibold">Skills</h3>
        <p className="mt-1 text-sm text-muted">Type a skill and press Enter</p>
      </div>
      <form onSubmit={add}>
        <input value={value} onChange={(e) => setValue(e.target.value)} placeholder="e.g. Docker" className={inputCls} />
      </form>
      <div className="flex flex-wrap gap-2">
        {skills.map((s) => (
          <span key={s} className="flex items-center gap-2 rounded-lg bg-card px-3 py-1.5 text-sm">
            {s}
            <button type="button" aria-label={`Remove ${s}`} onClick={() => onChange(skills.filter((x) => x !== s))}
              className="text-muted hover:text-red-400"><XIcon size={12} /></button>
          </span>
        ))}
      </div>
    </>
  );
}

function ContactEditor({ contact, onChange }) {
  const fields = [
    ["email", "Email"], ["github", "GitHub"], ["linkedin", "LinkedIn"], ["website", "Website"],
  ];
  return (
    <>
      <div>
        <h3 className="font-serif text-xl font-semibold">Contact</h3>
        <p className="mt-1 text-sm text-muted">Shown on your Contact button</p>
      </div>
      {fields.map(([name, label]) => (
        <label key={name} className="block text-sm">
          <span className="mb-1 block text-muted">{label}</span>
          <input value={contact[name] ?? ""} onChange={(e) => onChange({ ...contact, [name]: e.target.value })} className={inputCls} />
        </label>
      ))}
    </>
  );
}
async function toAvatar(file) {
  const img = await createImageBitmap(file);
  const side = Math.min(img.width, img.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 256, 256);
  ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256);
  return canvas.toDataURL("image/jpeg", 0.85);
}

function PhotoEditor({ avatar, github, onChange }) {
  const handle = String(github || "").replace(/\/+$/, "").split("/").pop().replace("@", "");
  const btn = "cursor-pointer rounded-lg border border-line bg-card px-3 py-2 text-sm hover:border-primary";

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) onChange(await toAvatar(file));
  };

  return (
    <div className="flex items-center gap-4">
      {avatar && <img src={avatar} alt="Profile" className="h-20 w-20 rounded-full object-cover" />}
      <div className="flex flex-wrap gap-2">
        <label className={btn}>
          Upload photo
          <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={pick} />
        </label>
        {handle && (
          <button type="button" className={btn} onClick={() => onChange(`https://github.com/${handle}.png?size=256`)}>
            Use GitHub photo
          </button>
        )}
        {avatar && (
          <button type="button" className={btn} onClick={() => onChange("")}>Remove</button>
        )}
      </div>
    </div>
  );
}

function AboutEditor({ profile, onChange }) {
  const fields = [
    ["name", "Full name"],
    ["title", "Role / title"],
    ["headline", "Headline"],
    ["availability", "Availability"],
  ];
  return (
    <>
      <div>
        <h3 className="font-serif text-xl font-semibold">About</h3>
        <p className="mt-1 text-sm text-muted">The first thing visitors see</p>
      </div>
      <PhotoEditor avatar={profile.avatar} github={profile.contact?.github}
        onChange={(v) => onChange("avatar", v)} />
      {fields.map(([name, label]) => (
        <label key={name} className="block text-sm">
          <span className="mb-1 block text-muted">{label}</span>
          <input
            value={profile[name] ?? ""}
            onChange={(e) => onChange(name, e.target.value)}
            className={inputCls}
          />
        </label>
      ))}
      <label className="block text-sm">
        <span className="mb-1 block text-muted">Bio</span>
        <textarea
          rows={4}
          value={profile.bio ?? ""}
          onChange={(e) => onChange("bio", e.target.value)}
          className={`${inputCls} resize-none`}
        />
      </label>
    </>
  );
}
export default function StructurePanel({
  tabs, activeTab, onTabChange, profile, onProfileChange, autoSync, onAutoSyncChange, onExport, onSave,
}) {
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (!justSaved) return;
    const t = setTimeout(() => setJustSaved(false), 1800);
    return () => clearTimeout(t);
  }, [justSaved]);

  const handleSaveClick = () => {
    onSave?.();
    setJustSaved(true);
  };

  const key = activeTab.toLowerCase();
    const filled = tabs.filter((t) => {
    if (t === "About") {
      return ["name", "title", "headline", "availability", "bio"].some((f) => profile[f]);
    }
    const v = profile[t.toLowerCase()];
    return Array.isArray(v) ? v.length > 0 : Object.values(v ?? {}).some(Boolean);
  }).length;

  return (
    <aside className="flex min-h-0 flex-col border-l border-line bg-card/30">
      <div className="border-b border-line px-6 pt-5">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold">Your details & structure</h2>
          <span className="rounded-lg bg-card px-3 py-1 text-sm text-accent">{filled} Active</span>
        </div>
        <div className="mt-4 flex gap-1 overflow-x-auto pb-3">
          {tabs.map((t) => (
            <button key={t} type="button" onClick={() => onTabChange(t)}
              className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm transition ${
                activeTab === t ? "bg-primary/15 text-primary" : "text-muted hover:text-content"
              }`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
               {key === "about" && <AboutEditor profile={profile} onChange={onProfileChange} />}
        {key === "skills" && <SkillsEditor skills={profile.skills} onChange={(v) => onProfileChange("skills", v)} />}
        {key === "contact" && <ContactEditor contact={profile.contact} onChange={(v) => onProfileChange("contact", v)} />}
        {SECTIONS[key] && (
          <EntryList key={key} config={SECTIONS[key]} items={profile[key]} onChange={(v) => onProfileChange(key, v)} />
        )}

        {key === "projects" && (
          <>
            <div className="flex gap-3 rounded-2xl border border-line bg-card p-5 text-sm leading-relaxed text-muted">
              <InfoIcon size={18} className="mt-0.5 shrink-0 text-accent" />
              Drag items using the grip handles to re-order your live showcase. AI Coach continuously matches visual emphasis to hierarchy.
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-line bg-card p-5">
              <div>
                <p className="font-semibold">Auto-sync GitHub commits</p>
                <p className="mt-0.5 text-sm text-muted">Sync repo stats every 6 hours</p>
              </div>
              <button type="button" role="switch" aria-checked={autoSync} onClick={() => onAutoSyncChange(!autoSync)}
                className={`relative h-8 w-14 rounded-full transition ${autoSync ? "bg-primary" : "bg-line"}`}>
                <span className={`absolute top-1 h-6 w-6 rounded-full bg-white transition-all ${autoSync ? "left-7" : "left-1"}`} />
              </button>
            </div>
          </>
        )}
      </div>

      <div className="flex gap-3 border-t border-line p-5">
        <button type="button" onClick={onExport}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-card px-4 py-3 text-sm transition hover:border-primary">
          <CodeIcon size={16} /> Export JSON
        </button>
        <button type="button" onClick={handleSaveClick}
          className="flex flex-[1.4] items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-slate-900 transition hover:brightness-110 active:scale-[0.99]">
          <SaveIcon size={16} /> {justSaved ? "Saved!" : "Save State"}
        </button>
      </div>
    </aside>
  );
}