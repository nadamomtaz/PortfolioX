import { CheckIcon } from "./icons";

const points = [
  "Connect GitHub or paste a link",
  "Get advice on your profile and READMEs",
  "Build a portfolio from GitHub and LinkedIn",
];

export default function RegHero() {
  return (
    <div>
      <h1 className="text-5xl font-medium leading-[1.1] tracking-tight">
        Turn your projects
        <br />
        into a professional
        <br />
        <span className="rounded-md bg-primary/20 px-2 font-serif italic">story</span> .
      </h1>

      <ul className="mt-10 space-y-3">
        {points.map((p) => (
          <li key={p} className="flex items-center gap-3 text-sm">
            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-line bg-primary/20 text-primary">
              <CheckIcon />
            </span>
            {p}
          </li>
        ))}
      </ul>
    </div>
  );
}
