export const mockDashboard = {
  appVersion: "v2.4 Pro",

  user: { name: "Omar Hassan", handle: "omar-hassan", avatar: "" },

  credits: {
    left: 5,
    total: 5,
    plan: "Free Tier",
    resetsIn: "next month",
    canUpgrade: true,
  },

  github: {
    reposAnalyzed: 3,
    statusLabel: "Diagnostics Active",
    checks: [
      { id: "booking-api", kind: "repo", label: "booking-api", status: "needs_work", message: "Needs setup steps & API docs", to: "/github-coach?item=booking-api" },
      { id: "bio", kind: "profile", label: "profile bio", status: "suggestion", message: "Add role + target location", to: "/github-coach?item=bio" },
      { id: "inventory-service", kind: "repo", label: "inventory-service", status: "ready", message: "Recruiter ready!", to: "/github-coach?item=inventory-service" },
    ],
  },

  portfolio: {
    version: "v1.4",
    syncLabel: "Autosaved",
    draft: {
      id: "draft-1",
      title: "Omar Hassan - Backend Developer",
      name: "Omar Hassan",
      updatedAt: "2h ago",
      previewUrl: "preview.portfoliox.dev/omar-h",
      to: "/portfolio-builder?draft=draft-1",
    },
  },
  activity: [
    { id: 1, type: "portfolio", title: "Omar Hassan Portfolio", subtitle: "Draft v1.4 • 4 projects linked", time: "2h ago", to: "/portfolio-builder?draft=draft-1" },
    { id: 2, type: "readme", title: "README diff for booking-api", subtitle: "Recommended 6 sections added", time: "Yesterday", to: "/github-coach?item=booking-api" },
  ],

  system: { online: true, message: "All systems online • GitHub Webhook synced", syncId: "#px-9482" },
};

export const emptyDashboard = {
  appVersion: "v1.0",
  user: { name: "", handle: "", avatar: "" },
  credits: {
    left: 5,
    total: 5,
    plan: "Free Tier",
    resetsIn: "next month",
    canUpgrade: true,
  },
  github: { reposAnalyzed: 0, statusLabel: "Not started", checks: [] },
  portfolio: { version: null, syncLabel: "No draft yet", draft: null },
  activity: [],
  system: { online: true, message: "All systems online", syncId: "" },
};