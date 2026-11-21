import { Routes, Route } from "react-router-dom";
import Home from "./pages/Homes/Home";
import Log from "./pages/Login&Reg/log";
import Reg from "./pages/Login&Reg/reg";
import VerifyEmail from "./pages/VerifyEmail";
import Dashboard from "./pages/Dashboard page/Dashboard";
import PortfolioBuilder from "./pages/Portfolio Builder page/PortfolioBuilder";
import GitHubCoachPage from "./pages/GitHubCoachpage/GitHubCoachPage";
import GitHubCoach from "./Pages/GitHubCoach/GitHubCoach";


export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Log />} />
      <Route path="/register" element={<Reg />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/portfolio-builder" element={<PortfolioBuilder />} />
      <Route path="/github-coach" element={<GitHubCoachPage />} />
      
<Route path="/github-coach/:repoId" element={<GitHubCoach />} />
    </Routes>
  );
}