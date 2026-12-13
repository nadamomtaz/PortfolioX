const BASE_URL =
  import.meta.env.VITE_API_URL && import.meta.env.VITE_API_URL.trim()
    ? import.meta.env.VITE_API_URL.trim()
    : "http://localhost:5000";

async function request(path, options = {}) {
  const token =
    localStorage.getItem("token") ||
    localStorage.getItem("authToken") ||
    localStorage.getItem("accessToken");

  const res = await fetch(`${BASE_URL}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || `Request failed (${res.status})`);
  }

  return res.json();
}

// offset/limit: بنجيب الريبوهات على دفعات (الأحدث الأول)
export async function getRepos({ source, githubUrl, offset = 0, limit = 6 }) {
  const params = new URLSearchParams({
    source,
    offset: String(offset),
    limit: String(limit),
  });
  if (githubUrl) params.set("url", githubUrl);

  const data = await request(`/api/github-coach/repos?${params}`);

  return {
    handle: data?.handle || "",
    repos: Array.isArray(data?.repos) ? data.repos : [],
    total: data?.total ?? 0,
    hasMore: Boolean(data?.hasMore),
  };
}

export function getPrefs() {
  return request("/api/github-coach/prefs");
}

export function savePrefs(prefs) {
  return request("/api/github-coach/prefs", {
    method: "PUT",
    body: JSON.stringify(prefs),
  });
}

export async function startReview(payload) {
  return request("/api/github-coach/review", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}