const BASE = import.meta.env.VITE_API_URL ?? "";

// true = بيانات تجريبية من غير باك إند، false = باك إند حقيقي
const USE_MOCK = true;

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- بيانات تجريبية ---------- */
const MOCK_ME = {
  name: "Omar Hassan",
  handle: "omar-hassan",
  avatar: "",
  credits: { left: 8, total: 10 },
};

const MOCK_SIDEBAR_REPOS = [
  { id: "demo-123", name: "portfolio-website", status: "analyzing", issuesCount: 3, kind: "repo", step: "Analyzing AST & repo structure" },
  { id: "2", name: "todo-app", status: "done", issuesCount: 0, kind: "repo" },
  { id: "profile", name: "Profile README", status: "queued", issuesCount: 0, kind: "profile" },
];

const MOCK_SESSION = {
  repo: MOCK_SIDEBAR_REPOS[0],
  messages: [
    {
      id: "m1",
      role: "assistant",
      content: "Hi! I reviewed your repo. What does this project do in one sentence?",
      attachments: [],
      createdAt: new Date().toISOString(),
    },
  ],
  readme: {
    suggested: "# Portfolio Website\n\nA personal portfolio built with React.",
    diff: [
      { n: 1, type: "added", text: "# Portfolio Website" },
      { n: 2, type: "added", text: "" },
      { n: 3, type: "added", text: "A personal portfolio built with React." },
    ],
  },
};

/* ---------- الطلب الحقيقي ---------- */
async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    credentials: "include",
    ...options,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      message = body.message ?? message;
    } catch {
      /* الرد مش JSON */
    }
    throw new Error(message);
  }

  const ct = res.headers.get("content-type") ?? "";
  if (!ct.includes("application/json")) {
    throw new Error(`Expected JSON but got ${ct || "unknown"} from ${path} - check backend/proxy`);
  }
  return res.json();
}

/* ---------- الدوال اللي الـ hook بيستخدمها ---------- */
export const getMe = async () => {
  if (USE_MOCK) {
    await delay(300);
    return MOCK_ME;
  }
  return request("/api/me");
};

export const getRepos = async () => {
  if (USE_MOCK) {
    await delay(300);
    return MOCK_SIDEBAR_REPOS;
  }
  return request("/api/github-coach/repos");
};

export const getSession = async (repoId) => {
  if (USE_MOCK) {
    await delay(300);
    return MOCK_SESSION;
  }
  return request(`/api/github-coach/repos/${repoId}/session`);
};

export async function sendMessage(repoId, { text, files = [] }) {
  if (USE_MOCK) {
    await delay(800);
    const now = new Date().toISOString();
    return {
      userMessage: { id: `u-${Date.now()}`, role: "user", content: text, attachments: [], createdAt: now },
      assistantMessage: { id: `a-${Date.now()}`, role: "assistant", content: "Got it! (mock reply)", attachments: [], createdAt: now },
      readme: null,
    };
  }

  const form = new FormData();
  form.append("text", text);
  files.forEach((file) => form.append("files", file));

  return request(`/api/github-coach/repos/${repoId}/messages`, {
    method: "POST",
    body: form,
  });
}