import { CodeIcon, LayoutIcon } from "./icons";

const features = [
  {
    icon: <CodeIcon />,
    title: "GitHub Coach",
    desc: "Know exactly what to fix in your profile and READMEs.",
  },
  {
    icon: <LayoutIcon />,
    title: "Portfolio Builder",
    desc: "A portfolio built from your GitHub and LinkedIn.",
  },
];

export default function LogHero() {
  return (
    <div>
      <h1 className="text-5xl font-medium leading-[1.1] tracking-tight">
        Your projects,
        <br />
        <span className="rounded-md bg-primary/20 px-2 font-serif italic">finally</span> in
        <br />
        one story.
      </h1>

      <ul className="mt-10 space-y-5">
        {features.map((f) => (
          <li key={f.title} className="flex items-start gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-card text-primary">
              {f.icon}
            </span>
            <div>
              <p className="text-sm font-medium">{f.title}</p>
              <p className="text-xs text-muted">{f.desc}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}