import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_BASE_URL =
  (import.meta.env.VITE_API_URL || "").trim() || "http://localhost:5000";

// الـ backend بيرجّعنا هنا بعد Google/GitHub ومعاه الـ token في #fragment
export default function AuthCallback() {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  useEffect(() => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    fetch(`${API_BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (!data.success) throw new Error("Invalid session");
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(data.user));
        navigate("/dashboard", { replace: true });
      })
      .catch(() => setError("Could not finish login. Please try again."));
  }, [navigate]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 text-sm text-muted">
      {error ? (
        <>
          <p role="alert" className="text-red-400">{error}</p>
          <Link to="/login" className="text-content underline">Back to login</Link>
        </>
      ) : (
        <p>Signing you in...</p>
      )}
    </div>
  );
}