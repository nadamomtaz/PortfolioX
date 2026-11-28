const BASE_URL =
  import.meta.env.VITE_API_URL && import.meta.env.VITE_API_URL.trim()
    ? import.meta.env.VITE_API_URL.trim()
    : "http://localhost:5000";

export const SAMPLE_REPOS = [
  {
    id: 1,
    name: "portfolio-website",
    description: "Responsive developer portfolio with interactive project showcase.",
    language: "JavaScript",
    languageColor: "#f1e05a",
    stars: 12,
    forks: 3,
    readmeStatus: "ok",
    hasDescription: true,
    selectedByDefault: true,
  },
  {
    id: 2,
    name: "todo-app",
    description: "Task management web app with filtering and local persistence.",
    language: "TypeScript",
    languageColor: "#3178c6",
    stars: 5,
    forks: 1,
    readmeStatus: "short",
    hasDescription: false,
    selectedByDefault: true,
  },
  {
    id: 3,
    name: "weather-api",
    description: "REST weather forecast service with caching and rate limiting.",
    language: "Python",
    languageColor: "#3572A5",
    stars: 8,
    forks: 2,
    readmeStatus: "title_only",
    hasDescription: true,
    selectedByDefault: false,
  },
  {
    id: 4,
    name: "algorithms-practice",
    description: "",
    language: "C++",
    languageColor: "#f34b7d",
    stars: 2,
    forks: 0,
    readmeStatus: "none",
    hasDescription: false,
    selectedByDefault: false,
  },
];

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

function getCurrentUserFromStorage() {
  const keys = ["user", "currentUser", "authUser", "profile"];
  for (const k of keys) {
    try {
      const raw = localStorage.getItem(k);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        const handle =
          parsed.githubUsername ||
          parsed.githubHandle ||
          parsed.username ||
          parsed.handle ||
          (parsed.name ? parsed.name.toLowerCase().replace(/\s+/g, "-") : "");
        if (handle) return handle;
      }
    } catch {
      
    }
  }
  return "";
}

export async function getRepos({ source, githubUrl }) {
  const params = new URLSearchParams({ source });
  if (githubUrl) params.set("url", githubUrl);

  try {
    const data = await request(`/api/github-coach/repos?${params}`);
    const repos = Array.isArray(data?.repos)
      ? data.repos
      : Array.isArray(data)
      ? data
      : [];

    const handle =
      data?.handle ||
      data?.username ||
      (source === "link" && githubUrl
        ? githubUrl.replace(/\/+$/, "").split("/").pop()
        : getCurrentUserFromStorage()) ||
      "";

    return {
      handle,
      repos: repos.length > 0 ? repos : SAMPLE_REPOS,
      isSample: repos.length === 0,
    };
  } catch {
    const fallbackHandle =
      source === "link" && githubUrl
        ? githubUrl.replace(/\/+$/, "").split("/").pop()
        : getCurrentUserFromStorage() || "account";

    return {
      handle: fallbackHandle,
      repos: SAMPLE_REPOS,
      isSample: true,
    };
  }
}

export async function startReview(payload) {
  try {
    return await request("/api/github-coach/review", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  } catch {
    return { reviewId: `review-${Date.now()}` };
  }
}