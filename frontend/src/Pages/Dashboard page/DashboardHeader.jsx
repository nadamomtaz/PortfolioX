export default function DashboardHeader({ version }) {
  return (
    <div className="pb-12 pt-14">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex items-center gap-2 rounded-full bg-card px-4 py-2 font-mono text-xs font-semibold uppercase tracking-widest text-accent">
          <span className="h-2 w-2 rounded-full bg-accent" />
          Workspace Switcher
        </span>
        {version && <span className="text-sm text-muted">{version}</span>}
      </div>

      <h1 className="font-serif text-5xl leading-tight sm:text-6xl">
        What do you want to{" "}
        <span className="rounded-xl bg-card px-4 italic">work on</span> today?
      </h1>

      <p className="mt-5 max-w-2xl text-muted">
        Choose a dedicated AI tool. You can switch between them anytime from the navigation bar.
      </p>
    </div>
  );
}