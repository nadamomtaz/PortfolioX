import { GithubIcon, GoogleIcon } from "./icons";

const base =
  "flex items-center justify-center gap-2 border border-line bg-card px-4 py-3 text-xs font-medium text-content transition hover:border-primary";

// variant="row"   → جنب بعض (Register)
// variant="stack" → فوق بعض (Login)
export default function SocialButtons({ variant = "row", onGithub, onGoogle }) {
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