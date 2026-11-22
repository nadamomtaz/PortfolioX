const API_BASE_URL = "http://localhost:5000";

export const verifyEmail = async (emailParam, codeParam) => {
  const email = (emailParam || localStorage.getItem("pending_email") || "")
    .toString()
    .trim();
  const otp = (codeParam || "").toString().trim();

  const res = await fetch(`${API_BASE_URL}/api/auth/verify-email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, otp }),
  });

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.message || "Invalid or expired verification code.");
  }

  if (data.token) {
    localStorage.setItem("token", data.token);
  }
  if (data.user) {
    localStorage.setItem("user", JSON.stringify(data.user));
  }

  return data;
};

export const resendCode = async (emailParam) => {
  const email = (emailParam || localStorage.getItem("pending_email") || "")
    .toString()
    .trim();

  const res = await fetch(`${API_BASE_URL}/api/auth/resend-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.message || "Could not resend verification code.");
  }

  return data;
};