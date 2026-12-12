import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import PortfolioSite from "../Portfolio Builder page/PortfolioSite";
import { getPublicPortfolio } from "../Portfolio Builder page/chatApi";

export default function PublicPortfolio() {
  const { slug } = useParams();
  const [state, setState] = useState({ loading: true, error: "", profile: null });

  useEffect(() => {
    let cancelled = false;
    setState({ loading: true, error: "", profile: null });

    getPublicPortfolio(slug)
      .then((data) => {
        if (cancelled) return;
        const profile = data.portfolio.profile;
        document.title = `${profile.name || "Portfolio"} | PortfolioX`;
        setState({ loading: false, error: "", profile });
      })
      .catch((e) => {
        if (!cancelled) {
          setState({ loading: false, error: e?.message || "Not found", profile: null });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (state.loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-100 font-sans text-sm text-slate-500">
        Loading...
      </div>
    );
  }

  if (state.error) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-100 px-4 text-center font-sans">
        <div>
          <p className="text-lg font-semibold text-slate-800">Portfolio not found</p>
          <p className="mt-1 text-sm text-slate-500">{state.error}</p>
          <a href="/" className="mt-4 inline-block text-sm font-medium text-purple-600 hover:underline">
            Go to PortfolioX
          </a>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10 font-sans">
      <div className="mx-auto max-w-4xl">
        <PortfolioSite profile={state.profile} />
        <p className="mt-6 text-center text-xs text-slate-400">
          Built with{" "}
          <a href="/" className="font-medium text-purple-600 hover:underline">
            PortfolioX
          </a>
        </p>
      </div>
    </main>
  );
}