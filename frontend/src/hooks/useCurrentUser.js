import { useEffect, useState } from "react";

const API_BASE_URL =
  (import.meta.env.VITE_API_URL || "").trim() || "http://localhost:5000";

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

// مكان واحد بس بيقرر: الاسم، الـ handle، الصورة، والـ credits
export const normalizeUser = (raw) => {
  if (!raw) return null;

  const emailName = raw.email ? raw.email.split("@")[0] : "";
  const name = raw.fullName || raw.name || raw.username || emailName || "Account";
  const handle =
    raw.githubUsername ||
    emailName ||
    name.toLowerCase().replace(/\s+/g, "-");

  return {
    name,
    handle,
    email: raw.email || "",
    avatar: raw.avatar || "",
    credits: { left: raw.credits ?? 5, total: 5 },
  };
};

export default function useCurrentUser() {
  const [user, setUser] = useState(() => normalizeUser(readStoredUser()));

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    let active = true;
    fetch(`${API_BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.user) return;
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(normalizeUser(data.user));
      })
      .catch(() => {
        // لو السيرفر مش شغال، نكمل بالبيانات المحفوظة
      });

    return () => {
      active = false;
    };
  }, []);

  return user;
}