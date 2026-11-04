import { useState } from "react";
import { Link } from "react-router-dom";
import SocialButtons from "./SocialButtons";
import OrDivider from "./OrDivider";
import FormField from "./FormField";
import SubmitButton from "./SubmitButton";

export default function LogForm() {
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: login API
  };

  return (
    <div>
      <h2 className="font-serif text-4xl italic">Welcome back.</h2>
      <p className="mb-6 mt-1 text-xs text-muted">Log in to continue with your portfolio.</p>

      <SocialButtons variant="stack" />
      <OrDivider />

      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField label="Email" type="email" placeholder="you@example.com" />

        <FormField
          label="Password"
          type={showPassword ? "text" : "password"}
          placeholder="Your password"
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

        <SubmitButton>Log in</SubmitButton>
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