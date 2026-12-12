import { Link } from "react-router-dom";
import ToolCard from "./ToolCard";
import {
  AlertIcon,
  CheckCircleIcon,
  CodeIcon,
  FolderIcon,
  ListPlusIcon,
  UserIcon,
} from "./icons";

const statusStyle = {
  needs_work: { cls: "bg-red-500/15 text-red-500", Icon: AlertIcon },
  suggestion: { cls: "bg-primary/15 text-primary", Icon: ListPlusIcon },
  ready: { cls: "bg-accent/15 text-accent", Icon: CheckCircleIcon },
};

function CheckRow({ check }) {
  const { cls, Icon } = statusStyle[check.status] ?? statusStyle.suggestion;
  const LeftIcon =
    check.kind === "profile" ? UserIcon : check.status === "ready" ? CheckCircleIcon : FolderIcon;

  return (
    <Link
      to={check.to}
      className="flex items-center justify-between gap-3 rounded-xl bg-card px-4 py-3 transition hover:bg-content/5"
    >
      <span className="flex items-center gap-3 text-sm">
        <LeftIcon className="text-muted" />
        {check.label}
      </span>
      <span className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs ${cls}`}>
        <Icon width={14} height={14} />
        {check.message}
      </span>
    </Link>
  );
}

export default function GithubCoachCard({ data }) {
  return (
    <ToolCard
      icon={<CodeIcon width={20} height={20} />}
      label="GitHub Coach"
      subtitle={`${data.reposAnalyzed} repos analyzed`}
      badge={
        <span className="whitespace-nowrap rounded-full bg-main px-4 py-2 text-xs">
          {data.statusLabel}
        </span>
      }
      title="Improve your GitHub profile & READMEs."
      to="/github-coach"
      description="Inspect your public repositories. Get actionable guidance to turn bare repositories into recruiter-ready project showcases with clean documentation."
      cta="Open GitHub Coach"
    >
      {data.checks.length > 0 ? (
        <div className="space-y-2 rounded-2xl bg-main p-3">
          {data.checks.map((c) => (
            <CheckRow key={c.id} check={c} />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl bg-main p-6 text-center text-sm text-muted">
          Run your first GitHub Coach review to see diagnostics.
        </p>
      )}
    </ToolCard>
  );
}