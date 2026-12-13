import { GithubIcon, GoogleIcon } from "./icons";

const API_BASE_URL =
  (import.meta.env.VITE_API_URL || "").trim() || "http://localhost:5000";

const goTo = (provider) => () => {
  window.location.href = `${API_BASE_URL}/api/auth/${provider}`;
};

const base =
  "flex items-center justify-center gap-2 border border-line bg-card px-4 py-3 text-xs font-medium text-content transition hover:border-primary";

export default function SocialButtons({
  variant = "row",
  onGithub = goTo("github"),
  onGoogle = goTo("google"),
}) {
  const stack = variant === "stack";
  const shape = stack ? "rounded-full" : "rounded-xl";

  return (
    <div className={stack ? "flex flex-col gap-3" : "grid grid-cols-2 gap-3"}>
      <button type="button" onClick={onGithub} className={`${base} ${shape}`}>
        <GithubIcon /> {stack ? "Continue with GitHub" : "GitHub"}
      </button>
      <button type="button" onClick={onGoogle} className={`${base} ${shape}`}>
        <GoogleIcon /> {stack ? "Continue with Google" : "Google"}
      </button>
    </div>
  );
}