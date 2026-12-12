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

export const getMe = async () => {
  const { user } = await request("/api/auth/me");
  return {
    name: user.fullName,
    handle: user.githubUsername || user.email.split("@")[0],
    credits: { left: user.credits, total: 5 },
  };
};

export const getReview = (reviewId) =>
  request(`/api/github-coach/reviews/${reviewId}`);

export const getSession = (reviewId, targetId) =>
  request(
    `/api/github-coach/reviews/${reviewId}/targets/${encodeURIComponent(targetId)}`
  );

export const sendMessage = (reviewId, targetId, { text }) =>
  request(
    `/api/github-coach/reviews/${reviewId}/targets/${encodeURIComponent(targetId)}/messages`,
    { method: "POST", body: JSON.stringify({ text }) }
  );