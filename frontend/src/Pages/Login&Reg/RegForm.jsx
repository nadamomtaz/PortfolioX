import { useState } from "react";
import { useNavigate } from "react-router-dom";
import SocialButtons from "./SocialButtons";
import OrDivider from "./OrDivider";
import FormField from "./FormField";
import SubmitButton from "./SubmitButton";

const API_BASE_URL = "http://localhost:5000";

export default function RegForm() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    age: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName.trim(),
          age: form.age ? Number(form.age) : undefined,
          email: form.email.trim(),
          password: form.password,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Could not create account.");
        return;
      }

      const normalizedEmail = (data.email || form.email).trim();
      localStorage.setItem("pending_email", normalizedEmail);
      localStorage.removeItem("otp_resend_at");
      navigate("/verify-email");
    } catch (err) {
      setError("Network error. Please make sure the backend server is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="mb-6 font-serif text-4xl">Create your account.</h2>

      <SocialButtons variant="row" />
      <OrDivider />

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-[1fr_80px] gap-3">
          <FormField
            label="Full name"
            type="text"
            placeholder="Your name"
            value={form.fullName}
            onChange={handleChange("fullName")}
            required
          />
          <FormField
            label="Age"
            type="number"
            placeholder="22"
            min="1"
            value={form.age}
            onChange={handleChange("age")}
          />
        </div>

        <FormField
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange("email")}
          required
        />

        <div className="grid grid-cols-2 gap-3">
          <FormField
            label="Password"
            type="password"
            placeholder="8+ characters"
            minLength={8}
            value={form.password}
            onChange={handleChange("password")}
            required
          />
          <FormField
            label="Confirm password"
            type="password"
            placeholder="Type it again"
            minLength={8}
            value={form.confirmPassword}
            onChange={handleChange("confirmPassword")}
            required
          />
        </div>

        {error && (
          <p className="text-xs text-red-500" role="alert">
            {error}
          </p>
        )}

        <SubmitButton disabled={loading}>
          {loading ? "Creating account..." : "Create account"}
        </SubmitButton>
      </form>

      <p className="mt-5 text-center text-[11px] text-muted">
        By creating an account you agree to the{" "}
        <a href="/terms" className="text-content underline">
          Terms
        </a>{" "}
        and{" "}
        <a href="/privacy" className="text-content underline">
          Privacy Policy
        </a>
        .
      </p>
    </div>
  );
}