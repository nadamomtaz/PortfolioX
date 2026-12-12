import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { emptyDashboard } from "./dashboardData";
import DashboardNavbar from "./DashboardNavbar";
import DashboardHeader from "./DashboardHeader";
import GithubCoachCard from "./GithubCoachCard";
import PortfolioBuilderCard from "./PortfolioBuilderCard";
import PlanQuotaCard from "./PlanQuotaCard";
import RecentActivity from "./RecentActivity";

const API_BASE_URL = "http://localhost:5000";

const formatUser = (rawUser, fallbackUser) => {
  const fullName = rawUser?.fullName || rawUser?.name || fallbackUser.name || "User";
  const handle = rawUser?.email
    ? rawUser.email.split("@")[0]
    : rawUser?.handle || fallbackUser.handle || fullName.toLowerCase().replace(/\s+/g, "-");

  return {
    ...fallbackUser,
    name: fullName,
    handle,
    email: rawUser?.email || fallbackUser.email || "",
    avatar: rawUser?.avatar || fallbackUser.avatar || "",
  };
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(() => {
    try {
      const savedUser = JSON.parse(localStorage.getItem("user") || "null");
      if (savedUser) {
        return {
          ...emptyDashboard,
          user: formatUser(savedUser, emptyDashboard.user),
          credits: {
            ...emptyDashboard.credits,
            left: savedUser.credits ?? emptyDashboard.credits.left,
          },
        };
      }
    } catch {
    }
    return emptyDashboard;
  });
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    fetch(`${API_BASE_URL}/api/dashboard`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (res.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login", { replace: true });
          return null;
        }
        return res.json();
      })
      .then((result) => {
        if (result?.success && result?.data) {
          const d = result.data;
          localStorage.setItem("user", JSON.stringify(d.user));
          setData((prev) => ({
            ...prev,
            ...d,
            user: formatUser(d.user, prev.user),
          }));
        }
      })
      .catch((err) => {
        console.error("Error loading dashboard:", err);
      });
  }, [navigate]);

  const handleDownload = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/portfolio`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const result = await res.json();
      if (!result?.portfolio?.profile) {
        navigate("/portfolio-builder");
        return;
      }
      const blob = new Blob(
        [JSON.stringify({ profile: result.portfolio.profile }, null, 2)],
        { type: "application/json" }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "portfolio.json";
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Download failed:", e);
    }
  };

  const handlePublish = () => navigate("/portfolio-builder");

  const handleProfileClick = () => {
    setMenuOpen((prev) => !prev);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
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

        {menuOpen && (
          <div className="mx-auto flex max-w-7xl justify-end px-6 pt-2">
            <div className="z-30 w-60 rounded-xl border border-line bg-card p-3 font-sans text-xs shadow-xl">
              <p className="truncate font-medium text-content">{data.user.name}</p>
              {data.user.email && (
                <p className="mt-0.5 truncate text-muted">{data.user.email}</p>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="mt-3 w-full rounded-lg border border-line bg-main px-3 py-2 text-left font-medium text-red-400 transition hover:border-red-400/50"
              >
                Log out
              </button>
            </div>
          </div>
        )}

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