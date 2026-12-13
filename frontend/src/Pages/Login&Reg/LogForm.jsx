import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import SocialButtons from "./SocialButtons";
import OrDivider from "./OrDivider";
import FormField from "./FormField";
import SubmitButton from "./SubmitButton";

const API_BASE_URL = "http://localhost:5000";

export default function LogForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(searchParams.get("error") || "");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await res.json();

      if (data.needsVerification) {
        localStorage.setItem("pending_email", (data.email || email).trim());
        localStorage.removeItem("otp_resend_at");
        navigate("/verify-email");
        return;
      }

      if (!res.ok || !data.success) {
        setError(data.message || "Invalid email or password.");
        return;
      }

      if (data.token) {
        localStorage.setItem("token", data.token);
      }
      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
      }

      navigate("/dashboard");
    } catch (err) {
      setError("Network error. Please make sure the backend server is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="font-serif text-4xl italic">Welcome back.</h2>
      <p className="mb-6 mt-1 text-xs text-muted">Log in to continue with your portfolio.</p>

      <SocialButtons variant="stack" />
      <OrDivider />

      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError("");
          }}
          required
        />

        <FormField
          label="Password"
          type={showPassword ? "text" : "password"}
          placeholder="Your password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (error) setError("");
          }}
          required
          rightSlot={
            <Link to="/forgot-password" className="text-[11px] text-primary hover:underline">
              Forgot password?
            </Link>
          }
          inputSuffix={
            <button type="button" onClick={() => setShowPassword((s) => !s)}>
              {showPassword ? "Hide" : "Show"}
            </button>
          }
        />

        {error && (
          <p className="text-xs text-red-400" role="alert">
            {error}
          </p>
        )}

        <SubmitButton disabled={loading}>
          {loading ? "Logging in..." : "Log in"}
        </SubmitButton>
      </form>

      <p className="mt-5 text-center text-[11px] text-muted">
        No account yet?{" "}
        <Link to="/register" className="text-content underline">
          Create one
        </Link>
      </p>
    </div>
  );
}