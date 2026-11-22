import { useState } from "react";
import DashboardNavbar from "../Dashboard page/DashboardNavbar";
import { mockDashboard } from "../Dashboard page/dashboardData";
import { mockBuilder } from "./builderData";
import { sendChatMessage } from "./chatApi";
import BuilderTopBar from "./BuilderTopBar";
import CoachChat from "./CoachChat";
import LivePreview from "./LivePreview";
import StructurePanel from "./StructurePanel";

const timeNow = () => new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

export default function PortfolioBuilder() {
  const [data] = useState(mockBuilder);
  const [dash] = useState(mockDashboard); // user + credits للناف بار

  const [messages, setMessages] = useState(data.chat);
  const [pending, setPending] = useState(false);
  const [profile, setProfile] = useState(data.profile);
  const [canvasCode, setCanvasCode] = useState(data.canvasCode);

  const [activeTab, setActiveTab] = useState("Projects");
  const [device, setDevice] = useState("desktop");
  const [zoom, setZoom] = useState(100);
  const [autoSync, setAutoSync] = useState(true);
  const [saved, setSaved] = useState(true);

  // ---------- Chat ----------
  const runRequest = async (userMsg) => {
    setPending(true);
    try {
      const res = await sendChatMessage({
        text: userMsg.text,
        attachments: userMsg.attachments,
        profile,
      });

      setMessages((prev) =>
        prev
          .map((m) => (m.id === userMsg.id ? { ...m, status: "sent" } : m))
          .concat({
            id: crypto.randomUUID(), role: "ai", time: timeNow(), attachments: [],
            text: res.reply, applied: res.applied, followUp: res.followUp,
          })
      );

      if (res.canvasCode) setCanvasCode(res.canvasCode);
      if (res.profilePatch) setProfile((p) => ({ ...p, ...res.profilePatch }));
      if (res.canvasCode || res.profilePatch) setSaved(false);
    } catch {
      setMessages((prev) => prev.map((m) => (m.id === userMsg.id ? { ...m, status: "error" } : m)));
    } finally {
      setPending(false);
    }
  };

  const handleSend = ({ text, attachments }) => {
    const msg = { id: crypto.randomUUID(), role: "user", time: timeNow(), text, attachments, status: "sending" };
    setMessages((prev) => [...prev, msg]);
    runRequest(msg);
  };

  const handleRetry = (id) => {
    const msg = messages.find((m) => m.id === id);
    if (!msg) return;
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status: "sending" } : m)));
    runRequest(msg);
  };

  // ---------- Profile / Save ----------
  const handleProfileChange = (key, value) => {
    setProfile((p) => ({ ...p, [key]: value }));
    setSaved(false);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify({ profile, canvasCode }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "portfolio.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSave = () => {
    // TODO الباك: fetch("/api/portfolio", { method: "POST", body: JSON.stringify({ profile, canvasCode }) })
    setSaved(true);
  };

  return (
    <div className="flex h-screen flex-col bg-main font-serif text-content">
      <DashboardNavbar
        fluid
        user={dash.user}
        credits={dash.credits}
        onDownload={() => {}}
        onPublish={() => {}}
        onProfileClick={() => {}}
      />

      <BuilderTopBar
        sources={data.sources}
        device={device}
        onDeviceChange={setDevice}
        version={data.version}
        saved={saved}
        onAddSource={() => {}}
      />

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(320px,380px)_1fr_minmax(340px,420px)]">
        <CoachChat
          messages={messages}
          pending={pending}
          quickReplies={data.quickReplies}
          onSend={handleSend}
          onRetry={handleRetry}
          onOpenSettings={() => {}}
        />

        <LivePreview
          url={data.site.url}
          zoom={zoom}
          onZoomChange={setZoom}
          device={device}
          code={canvasCode}
          skills={profile.skills}
        />

        <StructurePanel
          tabs={data.tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          profile={profile}
          onProfileChange={handleProfileChange}
          autoSync={autoSync}
          onAutoSyncChange={setAutoSync}
          onExport={handleExport}
          onSave={handleSave}
        />
      </div>
    </div>
  );
}