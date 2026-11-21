import { useNavigate, useParams } from "react-router-dom";
import { Code2, ShieldCheck } from "lucide-react";
import DashboardNavbar from "../Dashboard page/DashboardNavbar";
import { mockDashboard } from "../Dashboard page/dashboardData";
import useCoachSession from "./useCoachSession";
import RepoSidebar from "./components/RepoSidebar";
import ChatPanel from "./components/ChatPanel";
import ReadmeInspector from "./components/ReadmeInspector";

/**
 * Route المقترح:  /github-coach/:repoId
 */
export default function GitHubCoach() {
  const { repoId } = useParams();
  const navigate = useNavigate();
  const { me, repos, repo, messages, readme, loading, error, sending, send, reload } = useCoachSession(repoId);

  if (loading && !me) {
    return <div className="grid min-h-screen place-items-center bg-main font-serif text-muted">Loading…</div>;
  }

  if (error && !me) {
    return (
      <div className="grid min-h-screen place-items-center bg-main font-serif">
        <div className="text-center">
          <p className="text-danger">{error}</p>
          <button onClick={reload} className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm text-white">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-main font-serif text-content">
      <DashboardNavbar
        fluid
        user={mockDashboard.user}
        credits={mockDashboard.credits}
        onDownload={() => {}}
        onPublish={() => {}}
        onProfileClick={() => {}}
      />

      <div className="flex min-h-0 w-full flex-1 flex-col">
        {/* Breadcrumb */}
        <div className="flex shrink-0 flex-wrap items-center gap-3 px-6 py-4 text-sm">
          <div className="flex items-center gap-2 text-muted">
            <span>GitHub Coach</span>
            <span>/</span>
            <span>@{me.handle}</span>
            <span>/</span>
            <Code2 size={14} className="text-accent" />
            <span className="font-medium text-primary">{repo?.name}</span>
          </div>

          {repo?.status === "analyzing" && (
            <span className="flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              README audit in progress
            </span>
          )}

          <div className="ml-auto hidden items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-xs text-muted lg:flex">
            <ShieldCheck size={14} className="text-accent" />
            Public audit only. Zero write permissions required. Suggestions are copied manually.
          </div>
        </div>

        <main className="grid min-h-0 min-w-0 flex-1 gap-6 overflow-y-auto px-6 pb-6 lg:grid-cols-[260px_minmax(0,1fr)_minmax(0,400px)] lg:grid-rows-[minmax(0,1fr)] lg:overflow-hidden">
          <RepoSidebar
            repos={repos}
            activeId={repoId}
            onSelect={(id) => navigate(`/github-coach/${id}`)}
            onSwitchRepo={() => navigate("/github-coach")}
          />
          <ChatPanel repo={repo} user={me} messages={messages} sending={sending} onSend={send} onReload={reload} />
          <ReadmeInspector readme={readme} />
        </main>
      </div>
    </div>
  );
}