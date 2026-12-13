import { useEffect, useRef, useState } from "react";
import DashboardNavbar from "../Dashboard page/DashboardNavbar";
import { getMe } from "../GitHubCoach/api";
import {
  emptyBuilder,
  timeNow,
  toChatMessages,
  toSourceChips,
  welcomeMessage,
  withDefaults,
} from "./builderData";
import {
  getPortfolio,
  importSources,
  publishPortfolio,
  savePortfolio,
  sendChatMessage,
  unpublishPortfolio,
} from "./chatApi";
import BuilderTopBar from "./BuilderTopBar";
import CoachChat from "./CoachChat";
import ImportDialog from "./ImportDialog";
import LivePreview from "./LivePreview";
import PublishDialog from "./PublishDialog";
import StructurePanel from "./StructurePanel";

function getStoredUser() {
  try {
    const u = JSON.parse(localStorage.getItem("user") || "null");
    if (!u) return null;
    return {
      name: u.fullName || u.name || "Account",
      handle: u.githubUsername || (u.email ? u.email.split("@")[0] : "account"),
      credits: { left: u.credits ?? 5, total: 5 },
    };
  } catch {
    return null;
  }
}

const toHistory = (list) =>
  list
    .filter((m) => !m.notice && m.id !== "welcome" && m.text)
    .slice(-6)
    .map((m) => ({ role: m.role === "ai" ? "assistant" : "user", text: m.text }));

export default function PortfolioBuilder() {
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [messages, setMessages] = useState(() => [welcomeMessage()]);
  const [pending, setPending] = useState(false);
  const [profile, setProfile] = useState(() => withDefaults());
  const [version, setVersion] = useState("v1.0");

  const [activeTab, setActiveTab] = useState("About");
  const [device, setDevice] = useState("desktop");
  const [zoom, setZoom] = useState(100);
  const [autoSync, setAutoSync] = useState(true);
  const [saved, setSaved] = useState(true);

  const [publishInfo, setPublishInfo] = useState({ published: false, slug: "" });
  const [showPublish, setShowPublish] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState("");

  const [sources, setSources] = useState([]);
  const [showImport, setShowImport] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState("");

  const lastSavedJson = useRef(JSON.stringify(withDefaults()));
  const profileRef = useRef(profile);
  profileRef.current = profile;

  useEffect(() => {
    let cancelled = false;
    Promise.all([getMe().catch(() => null), getPortfolio()])
      .then(([meData, portfolio]) => {
        if (cancelled) return;
        if (meData) setMe(meData);
        const loaded = withDefaults(portfolio?.profile);
        lastSavedJson.current = JSON.stringify(loaded);
        setProfile(loaded);
        setMessages([welcomeMessage(), ...toChatMessages(portfolio?.chatMessages)]);
        setSources(toSourceChips(portfolio?.sources));
        setVersion(`v1.${portfolio?.revision ?? 0}`);
        setPublishInfo({
          published: Boolean(portfolio?.published),
          slug: portfolio?.slug || "",
        });
      })
      .catch((e) => {
        if (!cancelled) setLoadError(e?.message || "Failed to load your portfolio");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (loading) return;
    const json = JSON.stringify(profile);
    if (json === lastSavedJson.current) return;

    setSaved(false);
    const timer = setTimeout(async () => {
      try {
        await savePortfolio(profile);
        lastSavedJson.current = json;
        if (JSON.stringify(profileRef.current) === json) setSaved(true);
      } catch (e) {
        console.error("Autosave failed:", e);
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [profile, loading]);

  // لو المستخدم خرج من الصفحة قبل ما الـ autosave يشتغل، احفظ فورًا
  useEffect(() => {
    const flush = () => {
      const json = JSON.stringify(profileRef.current);
      if (json === lastSavedJson.current) return;
      lastSavedJson.current = json;
      savePortfolio(profileRef.current, { keepalive: true }).catch((e) =>
        console.error("Autosave failed:", e)
      );
    };
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, []);

  const runRequest = async (userMsg, history) => {
    setPending(true);
    try {
      const res = await sendChatMessage({
        text: userMsg.text,
        profile,
        history,
      });

      setMessages((prev) =>
        prev
          .map((m) => (m.id === userMsg.id ? { ...m, status: "sent" } : m))
          .concat({
            id: crypto.randomUUID(),
            role: "ai",
            time: timeNow(),
            attachments: [],
            text: res.reply,
            applied: res.applied || undefined,
            followUp: res.followUp || undefined,
          })
      );

      if (res.profile) {
        const next = withDefaults(res.profile);
        lastSavedJson.current = JSON.stringify(next);
        setProfile(next);
        setSaved(true);
      }
      if (res.version) setVersion(res.version);
    } catch (e) {
      setMessages((prev) =>
        prev
          .map((m) => (m.id === userMsg.id ? { ...m, status: "error" } : m))
          .concat({
            id: crypto.randomUUID(),
            role: "ai",
            time: timeNow(),
            attachments: [],
            notice: true,
            text: `Sorry, that did not work: ${e?.message || "unknown error"}`,
          })
      );
    } finally {
      setPending(false);
    }
  };

  const handleSend = ({ text, attachments = [] }) => {
    if (!text) return;
    const msg = {
      id: crypto.randomUUID(),
      role: "user",
      time: timeNow(),
      text,
      attachments: [],
      status: "sending",
    };
    const history = toHistory(messages);

    const extra = attachments.length
      ? [
          {
            id: crypto.randomUUID(),
            role: "ai",
            time: timeNow(),
            attachments: [],
            notice: true,
            text: 'Chat attachments are not supported. Use the "Add GitHub or PDF" button at the top to import your sources.',
          },
        ]
      : [];

    setMessages((prev) => [...prev.filter((m) => !m.notice), msg, ...extra]);
    runRequest(msg, history);
  };

  const handleRetry = (id) => {
    const index = messages.findIndex((m) => m.id === id);
    if (index === -1) return;
    const msg = messages[index];
    setMessages((prev) =>
      prev
        .filter((m) => !m.notice)
        .map((m) => (m.id === id ? { ...m, status: "sending" } : m))
    );
    runRequest(msg, toHistory(messages.slice(0, index)));
  };

  const handleProfileChange = (key, value) => {
    setProfile((p) => ({ ...p, [key]: value }));
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify({ profile }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "portfolio.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSave = async () => {
    try {
      const res = await savePortfolio(profile, { checkpoint: true });
      lastSavedJson.current = JSON.stringify(profile);
      setSaved(true);
      if (res.portfolio) setVersion(`v1.${res.portfolio.revision ?? 0}`);
    } catch (e) {
      console.error("Save failed:", e);
    }
  };

  const handleImport = async ({ github, file }) => {
    setImporting(true);
    setImportError("");
    try {
      const res = await importSources({ github, file });

      const next = withDefaults(res.profile);
      lastSavedJson.current = JSON.stringify(next);
      setProfile(next);
      setSaved(true);
      if (res.version) setVersion(res.version);

      setSources((prev) => {
        const byId = new Map(prev.map((s) => [s.id, s]));
        toSourceChips(res.sources).forEach((s) => byId.set(s.id, s));
        return [...byId.values()];
      });

      setMessages((prev) => [
        ...prev.filter((m) => !m.notice),
        {
          id: crypto.randomUUID(),
          role: "ai",
          time: timeNow(),
          attachments: [],
          text: res.reply,
          applied: res.applied || undefined,
          followUp: res.followUp || undefined,
        },
      ]);
      setShowImport(false);
    } catch (e) {
      setImportError(e?.message || "Import failed. Please try again.");
    } finally {
      setImporting(false);
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    setPublishError("");
    try {
      await savePortfolio(profile);
      lastSavedJson.current = JSON.stringify(profile);
      setSaved(true);
      const res = await publishPortfolio();
      setPublishInfo({ published: true, slug: res.slug });
    } catch (e) {
      setPublishError(e?.message || "Could not publish.");
    } finally {
      setPublishing(false);
    }
  };

  const handleUnpublish = async () => {
    setPublishing(true);
    setPublishError("");
    try {
      await unpublishPortfolio();
      setPublishInfo((p) => ({ ...p, published: false }));
    } catch (e) {
      setPublishError(e?.message || "Could not unpublish.");
    } finally {
      setPublishing(false);
    }
  };

  const user =
    me || getStoredUser() || {
      name: "Account",
      handle: "account",
      credits: { left: 5, total: 5 },
    };

  const publicUrl =
    publishInfo.published && publishInfo.slug
      ? `${window.location.origin}/p/${publishInfo.slug}`
      : "";

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-main font-sans text-muted">
        Loading your portfolio...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="grid min-h-screen place-items-center bg-main font-sans">
        <div className="text-center">
          <p className="text-danger">{loadError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm text-white"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-main font-serif text-content">
      
      
        <DashboardNavbar
  fluid
  onDownload={handleExport}
  onPublish={() => {
    setPublishError("");
    setShowPublish(true);
  }}
/>

      <BuilderTopBar
        sources={sources}
        device={device}
        onDeviceChange={setDevice}
        version={version}
        saved={saved}
        onAddSource={() => {
          setImportError("");
          setShowImport(true);
        }}
      />

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(320px,380px)_1fr_minmax(340px,420px)]">
        <CoachChat
          messages={messages}
          pending={pending}
          quickReplies={emptyBuilder.quickReplies}
          onSend={handleSend}
          onRetry={handleRetry}
          onOpenSettings={() => {}}
        />

        <LivePreview
          url={publicUrl}
          zoom={zoom}
          onZoomChange={setZoom}
          device={device}
          profile={profile}
        />

        <StructurePanel
          tabs={emptyBuilder.tabs}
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

      <PublishDialog
        open={showPublish}
        onClose={() => setShowPublish(false)}
        info={publishInfo}
        publishing={publishing}
        error={publishError}
        onPublish={handlePublish}
        onUnpublish={handleUnpublish}
      />

      <ImportDialog
        open={showImport}
        onClose={() => setShowImport(false)}
        onImport={handleImport}
        importing={importing}
        error={importError}
      />
    </div>
  );
}