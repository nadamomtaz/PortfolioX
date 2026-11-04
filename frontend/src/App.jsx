import { Routes, Route } from "react-router-dom";
import Home from "./pages/Homes/Home";
import Log from "./pages/Login&Reg/log";
import Reg from "./pages/Login&Reg/reg";
import Dashboard from "./pages/Dashboard page/Dashboard";


export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Log />} />
      <Route path="/register" element={<Reg />} />
      <Route path="/dashboard" element={<Dashboard />} />
    </Routes>
  );
}