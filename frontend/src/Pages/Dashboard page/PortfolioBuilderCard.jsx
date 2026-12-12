import { Link } from "react-router-dom";
import ToolCard from "./ToolCard";
import { LayoutIcon } from "./icons";

function DraftPreview({ draft }) {
  return (
    <Link to={draft.to} className="block rounded-2xl bg-main p-3 transition hover:ring-1 hover:ring-primary/50">
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
        </div>
        <span className="font-mono text-xs text-muted">{draft.previewUrl}</span>
      </div>

      <div className="grid grid-cols-[1fr_2fr] gap-2">
        <div className="space-y-3 rounded-xl bg-card p-3">
          <span className="block h-10 w-10 rounded-full bg-line" />
          <span className="block h-2 w-2/3 rounded bg-line" />
          <span className="block h-2 w-1/3 rounded bg-line" />
        </div>
        <div className="flex flex-col justify-between rounded-xl bg-card p-3">
          <span className="block h-2 w-full rounded bg-line" />
          <div className="flex items-end justify-between">
            <div className="flex gap-2">
              <span className="h-2 w-10 rounded-full bg-primary" />
              <span className="h-2 w-8 rounded-full bg-accent" />
            </div>
            <span className="text-xs text-muted">{draft.name}</span>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between px-1 text-xs text-muted">
        <span>Draft ready: {draft.title}</span>
        <span>{draft.updatedAt}</span>
      </div>
    </Link>
  );
}

export default function PortfolioBuilderCard({ data }) {
  return (
    <ToolCard
      icon={<LayoutIcon width={20} height={20} />}
      label="Portfolio Builder"
      subtitle={data.version ? `${data.version} Live Sync` : "No draft yet"}
      badge={
        <span className="flex items-center gap-2 whitespace-nowrap rounded-full bg-main px-4 py-2 font-mono text-xs font-semibold text-accent">
          <span className="h-2 w-2 rounded-full bg-accent" />
          {data.syncLabel}
        </span>
      }
      title="Turn GitHub & LinkedIn into a portfolio."
      to="/portfolio-builder"
      description="Send your GitHub link, upload your LinkedIn as a PDF, then refine the generated portfolio via real-time interactive AI chat."
      cta="Open Portfolio Builder"
      highlight
    >
      {data.draft ? (
        <DraftPreview draft={data.draft} />
      ) : (
        <p className="rounded-2xl bg-main p-6 text-center text-sm text-muted">
          No drafts yet. Start your first portfolio.
        </p>
      )}
    </ToolCard>
  );
}