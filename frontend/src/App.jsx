import { Routes, Route } from "react-router-dom";
import Home from "./pages/Homes/Home";
import Log from "./pages/Login&Reg/log";
import Reg from "./pages/Login&Reg/reg";
import VerifyEmail from "./Pages/VerifyEmail";
import Dashboard from "./Pages/Dashboard page/Dashboard";
import PortfolioBuilder from "./Pages/Portfolio Builder page/PortfolioBuilder";
import GitHubCoachPage from "./Pages/GitHubCoachpage/GitHubCoachPage";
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