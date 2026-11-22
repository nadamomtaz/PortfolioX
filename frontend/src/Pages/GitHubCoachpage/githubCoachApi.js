console.log("GITHUB COACH API LOADED");

const BASE_URL =
  import.meta.env.VITE_API_URL && import.meta.env.VITE_API_URL.trim()
    ? import.meta.env.VITE_API_URL.trim()
    : "http://localhost:5000";

const USE_MOCK = true;

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

const MOCK_REPOS = [
  {
    id: 1,
    name: "portfolio-website",
    language: "JavaScript",
    languageColor: "#f1e05a",
    readmeStatus: "ok",
    hasDescription: true,
    selectedByDefault: true,
  },
  {
    id: 2,
    name: "todo-app",
    language: "TypeScript",
    languageColor: "#3178c6",
    readmeStatus: "short",
    hasDescription: false,
    selectedByDefault: true,
  },
  {
    id: 3,
    name: "weather-api",
    language: "Python",
    languageColor: "#3572A5",
    readmeStatus: "title_only",
    hasDescription: true,
    selectedByDefault: false,
  },
  {
    id: 4,
    name: "algorithms-practice",
    language: "C++",
    languageColor: "#f34b7d",
    readmeStatus: "none",
    hasDescription: false,
    selectedByDefault: false,
  },
];

async function request(path, options = {}) {
  const token = localStorage.getItem("token");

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

export async function getRepos({ source, githubUrl }) {
  console.log("getRepos called, USE_MOCK =", USE_MOCK, "BASE_URL =", BASE_URL);

  if (USE_MOCK) {
    await delay(600);
    const handle =
      source === "link" && githubUrl
        ? githubUrl.replace(/\/+$/, "").split("/").pop()
        : "omar-hassan";
    return { handle, repos: MOCK_REPOS };
  }

  const params = new URLSearchParams({ source });
  if (githubUrl) params.set("url", githubUrl);
  return request(`/api/github-coach/repos?${params}`);
}

export async function startReview(payload) {
  console.log("startReview called, USE_MOCK =", USE_MOCK);

  if (USE_MOCK) {
    await delay(800);
    return { reviewId: "demo-123" };
  }

  return request("/api/github-coach/review", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}