import DashboardNavbar from "../Dashboard page/DashboardNavbar";
import { mockDashboard } from "../Dashboard page/dashboardData";
import CoachHeader from "./CoachHeader";
import SourceSelector from "./SourceSelector";
import RepoSelector from "./RepoSelector";
import useGitHubCoach from "./useGitHubCoach";

export default function GitHubCoachPage() {
  const { user, credits } = mockDashboard;
  const coach = useGitHubCoach();

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-main font-serif text-content">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-primary/10 to-transparent" />

      <DashboardNavbar
        user={user}
        credits={credits}
        onDownload={() => {}}
        onPublish={() => {}}
        onProfileClick={() => {}}
      />

      <main className="relative mx-auto max-w-7xl space-y-8 px-6 pb-16 pt-12">
        <CoachHeader step={coach.step} />

        <SourceSelector
          mode={coach.mode}
          onModeChange={coach.setMode}
          handle={coach.connectedHandle}
          url={coach.url}
          onUrlChange={coach.setUrl}
          onLoad={coach.loadFromLink}
          loading={coach.loading}
        />

        <RepoSelector
          repos={coach.repos}
          selected={coach.selected}
          onToggle={coach.toggleRepo}
          onSubmit={coach.submit}
          loading={coach.loading}
          submitting={coach.submitting}
          error={coach.error}
          waitingForLink={coach.mode === "link" && !coach.loaded}
        />
      </main>
    </div>
  );
}