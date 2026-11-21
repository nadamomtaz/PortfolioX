import { useState } from "react";
import { mockDashboard } from "./dashboardData";
import DashboardNavbar from "./DashboardNavbar";
import DashboardHeader from "./DashboardHeader";
import GithubCoachCard from "./GithubCoachCard";
import PortfolioBuilderCard from "./PortfolioBuilderCard";
import PlanQuotaCard from "./PlanQuotaCard";
import RecentActivity from "./RecentActivity";

export default function Dashboard() {
  const [data, setData] = useState(mockDashboard);

  // لما الباك يجهز:
  // useEffect(() => {
  //   fetch("/api/dashboard").then((r) => r.json()).then(setData);
  // }, []);

  const handleDownload = () => {
    // TODO
  };
  const handlePublish = () => {
    // TODO
  };
  const handleProfileClick = () => {
    // TODO: قائمة الحساب / logout
  };

  return (
    <div className="flex h-screen flex-col bg-main font-serif text-content">
    <div className="relative min-h-screen bg-main text-content">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-primary/10 to-transparent" />

      <DashboardNavbar
        user={data.user}
        credits={data.credits}
        onDownload={handleDownload}
        onPublish={handlePublish}
        onProfileClick={handleProfileClick}
      />

      <main className="relative mx-auto max-w-7xl px-6 pb-16">
        <DashboardHeader version={data.appVersion} />

        <section className="grid gap-6 lg:grid-cols-2">
          <GithubCoachCard data={data.github} />
          <PortfolioBuilderCard data={data.portfolio} />
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_2fr]">
          <PlanQuotaCard credits={data.credits} />
          <RecentActivity items={data.activity} system={data.system} />
        </section>
      </main>
    </div>
    </div>
  );
}