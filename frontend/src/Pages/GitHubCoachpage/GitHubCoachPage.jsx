import { useEffect, useState } from "react";
import DashboardNavbar from "../Dashboard page/DashboardNavbar";
import CoachHeader from "./CoachHeader";
import SourceSelector from "./SourceSelector";
import RepoSelector from "./RepoSelector";
import useGitHubCoach from "./useGitHubCoach";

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

const AUDIT_HIGHLIGHTS = [
  {
    title: "Deep README Audit",
    description:
      "Scans for architecture diagrams, run commands, tech badges, and demo GIFs recruiters expect.",
  },
  {
    title: "First-Impression Index",
    description:
      "Evaluates pinned repos, headline role alignment, and bio clarity against senior benchmarks.",
  },
  {
    title: "1-Click PR Drafts",
    description:
      "Instantly exports polished markdown files directly ready for your repositories.",
  },
];

export default function GitHubCoachPage() {
  const coach = useGitHubCoach();
  const [user, setUser] = useState(() => getStoredUser());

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
          setUser({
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
        // نبقي على بيانات التخزين المحلي لو تعذر الاتصال
      });

    return () => {
      active = false;
    };
  }, []);

  const activeHandle =
    coach.connectedHandle || user?.handle || "account";

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-main font-sans text-content">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-primary/10 to-transparent" />

     <DashboardNavbar onDownload={() => {}} onPublish={() => {}} />

      <main className="relative mx-auto max-w-7xl space-y-8 px-6 pb-16 pt-12">
        <CoachHeader step={coach.step} />

         <SourceSelector
          mode={coach.mode}
          onModeChange={coach.setMode}
          connectedHandle={coach.connectedHandle}
          repoCount={coach.total}
          url={coach.url}
          onUrlChange={coach.setUrl}
          onLoad={coach.loadFromLink}
          loading={coach.loading}
          linkError={coach.linkError}
        />

        <RepoSelector
          repos={coach.repos}
          total={coach.total}
          hasMore={coach.hasMore}
          loadingMore={coach.loadingMore}
          onLoadMore={coach.loadMore}
          hiddenSelected={coach.hiddenSelected}
          selected={coach.selected}
          onToggle={coach.toggleRepo}
          onSelectBest={coach.selectBestMatches}
          onSubmit={coach.submit}
          loading={coach.loading}
          submitting={coach.submitting}
          error={coach.error}
          waitingForLink={coach.mode === "link" && !coach.loaded}
        />
        <section className="grid gap-4 md:grid-cols-3">
          {AUDIT_HIGHLIGHTS.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-line bg-card/70 p-5"
            >
              <h3 className="text-sm font-semibold text-content">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                {item.description}
              </p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}