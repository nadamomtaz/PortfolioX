import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Code2, ShieldCheck } from "lucide-react";
import DashboardNavbar from "../Dashboard page/DashboardNavbar";
import useCoachSession from "./useCoachSession";
import RepoSidebar from "./components/RepoSidebar";
import ChatPanel from "./components/ChatPanel";
import ReadmeInspector from "./components/ReadmeInspector";

const BASE_URL =
  import.meta.env.VITE_API_URL && import.meta.env.VITE_API_URL.trim()
    ? import.meta.env.VITE_API_URL.trim()
    : "http://localhost:5000";

const DEFAULT_CREDITS = { left: 5, total: 5 };

function getStoredUser() {
  const keys = ["user", "currentUser", "authUser", "profile"];
  for (const key of keys) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        const displayName =
          parsed.name ||
          parsed.fullName ||
          parsed.username ||
          parsed.email ||
          "Account";
        const handle =
          parsed.githubUsername ||
          parsed.githubHandle ||
          parsed.username ||
          parsed.handle ||
          String(displayName).toLowerCase().replace(/\s+/g, "-");
        return {
          ...parsed,
          name: displayName,
          handle,
        };
      }
    } catch {
   
    }
  }
  return null;
}

export default function GitHubCoach() {
  const { repoId } = useParams();
  const navigate = useNavigate();
  const { me, repos, repo, messages, readme, loading, error, sending, send, reload } =
    useCoachSession(repoId);

  const [storedUser, setStoredUser] = useState(() => getStoredUser());

  useEffect(() => {
    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("authToken") ||
      localStorage.getItem("accessToken");
    if (!token) return;

    let active = true;
    fetch(`${BASE_URL}/api/auth/me`, {
      credentials: "include",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        const profile = data.user || data;
        if (profile && (profile.name || profile.fullName || profile.username || profile.email)) {
          const displayName =
            profile.name ||
            profile.fullName ||
            profile.username ||
            profile.email;
          setStoredUser({
            ...profile,
            name: displayName,
            handle:
              profile.githubUsername ||
              profile.githubHandle ||
              profile.username ||
              profile.handle ||
              String(displayName).toLowerCase().replace(/\s+/g, "-"),
          });
        }
      })
      .catch(() => {
      
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading && !me && !storedUser) {
    return (
      <div className="grid min-h-screen place-items-center bg-main font-sans text-muted">
        Loading...
      </div>
    );
  }

  if (error && !me && !storedUser) {
    return (
      <div className="grid min-h-screen place-items-center bg-main font-sans">
        <div className="text-center">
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
  }

  const activeUser = {
    ...(storedUser || {}),
    ...(me || {}),
    name:
      me?.name ||
      me?.fullName ||
      storedUser?.name ||
      "Account",
    handle:
      repo?.owner ||
      me?.handle ||
      me?.githubUsername ||
      storedUser?.handle ||
      "account",
  };

  const activeHandle =
    repo?.owner ||
    me?.handle ||
    storedUser?.handle ||
    "account";

  const isAnalyzing =
    repo?.status === "analyzing" || repo?.status === "in_progress" || Boolean(repo?.name);

  return (
    <div className="flex min-h-screen flex-col bg-main font-sans text-content">
      <DashboardNavbar
        fluid
        user={activeUser}
        credits={DEFAULT_CREDITS}
        onDownload={() => {}}
        onPublish={() => {}}
        onProfileClick={() => {}}
      />

      <div className="flex min-h-0 w-full flex-1 flex-col">
        {/* شريط المسار والحالة */}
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
            <span>@{activeHandle}</span>
            <span>/</span>
            <Code2 size={14} className="text-accent" />
            <span className="font-medium text-primary">
              {repo?.name || repoId || "repository"}
            </span>

            {isAnalyzing && (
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

        {}
        <main className="grid min-h-0 w-full flex-1 gap-6 overflow-x-hidden px-6 py-6 lg:grid-cols-[270px_minmax(0,1fr)_390px]">
          <RepoSidebar
            repos={repos}
            activeId={repoId}
            onSelect={(id) => navigate(`/github-coach/${id}`)}
            onSwitchRepo={() => navigate("/github-coach")}
          />

          <ChatPanel
            repo={repo}
            user={activeUser}
            messages={messages}
            sending={sending}
            onSend={send}
            onReload={reload}
          />

          <ReadmeInspector readme={readme} />
        </main>
      </div>
    </div>
  );
}