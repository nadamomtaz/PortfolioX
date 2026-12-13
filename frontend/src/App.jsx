import { Routes, Route } from "react-router-dom";
import Home from "./Pages/Homes/Home";
import Log from "./Pages/Login&Reg/log";
import Reg from "./Pages/Login&Reg/reg";
import VerifyEmail from "./Pages/VerifyEmail";
import Dashboard from "./Pages/Dashboard page/Dashboard";
import PortfolioBuilder from "./Pages/Portfolio Builder page/PortfolioBuilder";
import GitHubCoachPage from "./Pages/GitHubCoachpage/GitHubCoachPage";
import GitHubCoach from "./Pages/GitHubCoach/GitHubCoach";
import PublicPortfolio from "./Pages/PublicPortfolio/PublicPortfolio";
import ComingSoon from "./Pages/ComingSoon";
import AuthCallback from "./Pages/AuthCallback";
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Log />} />
      <Route path="/register" element={<Reg />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/portfolio-builder" element={<PortfolioBuilder />} />
      <Route path="/github-coach" element={<GitHubCoachPage />} />
      <Route path="/github-coach/:repoId" element={<GitHubCoach />} />
      <Route path="/p/:slug" element={<PublicPortfolio />} />
      <Route path="/pricing" element={<ComingSoon />} />
      <Route path="/activity" element={<ComingSoon />} />
      <Route path="/terms" element={<ComingSoon />} />
      <Route path="/privacy" element={<ComingSoon />} />
      <Route path="/forgot-password" element={<ComingSoon />} />
      <Route path="*" element={<ComingSoon />} />
    </Routes>
  );
}