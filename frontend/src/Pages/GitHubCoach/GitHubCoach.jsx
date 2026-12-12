import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Code2, ShieldCheck } from "lucide-react";
import DashboardNavbar from "../Dashboard page/DashboardNavbar";
import useCoachSession from "./useCoachSession";
import RepoSidebar from "./components/RepoSidebar";
import ChatPanel from "./components/ChatPanel";
import ReadmeInspector from "./components/ReadmeInspector";

function getStoredUser() {
  try {
    const parsed = JSON.parse(localStorage.getItem("user") || "null");
    if (!parsed) return null;
    const name = parsed.fullName || parsed.name || parsed.email || "Account";
    const handle =
      parsed.githubUsername ||
      (parsed.email
        ? parsed.email.split("@")[0]
        : name.toLowerCase().replace(/\s+/g, "-"));
    return { ...parsed, name, handle };
  } catch {
    return null;
  }
}

export default function GitHubCoach() {
  // اسم البارامتر في App.jsx هو repoId، لكن قيمته دلوقتي هي id الـ review
  const { repoId: reviewId } = useParams();
  const navigate = useNavigate();
  const {
    me,
    targets,
    activeId,
    selectTarget,
    repo,
    messages,
    readme,
    vitality,
    loading,
    error,
    sending,
    send,
    reload,
  } = useCoachSession(reviewId);

  const [storedUser] = useState(() => getStoredUser());

  const activeUser = {
    ...(storedUser || {}),
    name: me?.name || storedUser?.name || "Account",
    handle: me?.handle || storedUser?.handle || "account",
  };

  const credits = {
    left: me?.credits?.left ?? storedUser?.credits ?? 5,
    total: me?.credits?.total ?? 5,
  };

  const activeTarget = targets.find((t) => t.id === activeId);
  const targetName = repo?.name || activeTarget?.name || "...";
  const ownerHandle = repo?.owner || activeUser.handle;

  const handleDownload = () => {
    if (!readme?.suggested) return;
    const blob = new Blob([readme.suggested], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "README.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  let centerPanel;
  if (error) {
    centerPanel = (
      <div className="grid min-h-[620px] place-items-center rounded-2xl border border-line bg-card/50 p-6 text-center">
        <div>
          <p className="text-danger">{error}</p>
          <button
            type="button"
            onClick={reload}
            className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm text-white"
          >
            Retry
          </button>
        </div>
      </div>
    );
  } else if (loading) {
    centerPanel = (
      <div className="grid min-h-[620px] place-items-center rounded-2xl border border-line bg-card/50 p-6 text-center text-sm text-muted">
        <div>
          <p className="font-medium text-content">Analyzing {targetName}...</p>
          <p className="mt-1">
            The first review can take up to 30 seconds. It is saved afterwards.
          </p>
        </div>
      </div>
    );
  } else {
    centerPanel = (
      <ChatPanel
        repo={repo}
        user={activeUser}
        messages={messages}
        sending={sending}
        onSend={send}
        onReload={reload}
        tagline={readme?.pitchTagline}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-main font-sans text-content">
      <DashboardNavbar
        fluid
        user={activeUser}
        credits={credits}
        onDownload={handleDownload}
        onPublish={() => navigate("/portfolio-builder")}
        onProfileClick={() => {}}
      />

      <div className="flex min-h-0 w-full flex-1 flex-col">
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-line/60 bg-main/60 px-6 py-3 text-sm">
          <div className="flex flex-wrap items-center gap-2 text-muted">
            <button
              type="button"
              onClick={() => navigate("/github-coach")}
              className="transition hover:text-content"
            >
              GitHub Coach
            </button>
            <span>/</span>
            <span>@{ownerHandle}</span>
            <span>/</span>
            <Code2 size={14} className="text-accent" />
            <span className="font-medium text-primary">{targetName}</span>

            {(loading || sending) && (
              <span className="ml-2 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-accent">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                README AUDIT IN PROGRESS
              </span>
            )}
          </div>

          <div className="hidden items-center gap-2 rounded-full border border-line bg-card px-4 py-1.5 text-xs text-muted lg:flex">
            <ShieldCheck size={14} className="text-accent" />
            <span>
              Public audit only. Zero write permissions required. Suggestions are copied manually.
            </span>
          </div>
        </div>

        <main className="grid min-h-0 w-full flex-1 gap-6 overflow-x-hidden px-6 py-6 lg:grid-cols-[270px_minmax(0,1fr)_390px]">
          <RepoSidebar
            repos={targets}
            vitality={vitality}
            activeId={activeId}
            onSelect={selectTarget}
            onSwitchRepo={() => navigate("/github-coach")}
          />

          {centerPanel}

          <ReadmeInspector readme={loading || error ? null : readme} />
        </main>
      </div>
    </div>
  );
}