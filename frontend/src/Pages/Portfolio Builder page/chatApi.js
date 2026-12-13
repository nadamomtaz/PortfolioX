const BASE_URL =
  (import.meta.env.VITE_API_URL || "").trim() || "http://localhost:5000";

async function request(path, options = {}) {
  const token = localStorage.getItem("token");

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
    throw new Error("Session expired. Please log in again.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const getPortfolio = async () => {
  const data = await request("/api/portfolio");
  return data.portfolio;
};

export const savePortfolio = (profile, { checkpoint = false, keepalive = false } = {}) =>
  request("/api/portfolio", {
    method: "PUT",
    keepalive, // يخلي الطلب يكمل حتى لو الصفحة اتقفلت
    body: JSON.stringify({ profile, checkpoint }),
  });

export const sendChatMessage = ({ text, profile, history }) =>
  request("/api/chat", {
    method: "POST",
    body: JSON.stringify({ text, profile, history }),
  });
  export const publishPortfolio = () =>
  request("/api/portfolio/publish", { method: "POST" });

export const unpublishPortfolio = () =>
  request("/api/portfolio/unpublish", { method: "POST" });

export const getPublicPortfolio = (slug) =>
  request(`/api/public/${encodeURIComponent(slug)}`);
export async function importSources({ github, file }) {
  const token = localStorage.getItem("token");
  const form = new FormData();
  if (github) form.append("github", github);
  if (file) form.append("linkedin", file);

  const res = await fetch(`${BASE_URL}/api/portfolio/import`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });

  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
    throw new Error("Session expired. Please log in again.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}