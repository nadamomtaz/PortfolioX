import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Mail, ShieldCheck } from "lucide-react";
import PublicNavbar from "../Homes/components/PublicNavbar";
import OtpInput from "./components/OtpInput";
import ResendTimer from "./components/ResendTimer";
import useCountdown from "./hooks/useCountdown";
import { resendCode, verifyEmail } from "./api";

const EMPTY = Array(6).fill("");

export default function VerifyEmail() {
  const navigate = useNavigate();
  const [email] = useState(
    () => localStorage.getItem("pending_email") || "nada@example.com"
  );
  const [digits, setDigits] = useState(EMPTY);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { seconds, restart } = useCountdown();
  const code = digits.join("");

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await verifyEmail(email, code);
      localStorage.removeItem("pending_email");
      localStorage.removeItem("otp_resend_at");
      navigate("/dashboard");
    } catch (err) {
      setError(err?.message || "Invalid or expired verification code.");
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await resendCode(email);
      restart();
      setDigits(EMPTY);
      setError("");
    } catch (err) {
      setError(err?.message || "Could not resend code.");
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-main text-content">
      <PublicNavbar>
        <div className="flex items-center gap-3 text-xs">
          <span className="hidden text-muted sm:inline">Already confirmed?</span>
          <Link
            to="/login"
            className="flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 font-medium text-content transition hover:border-primary hover:text-muted"
          >
            <span>Log in</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </PublicNavbar>

      <main className="grid flex-1 place-items-center px-4 py-10">
        <div className="w-full max-w-md">
          <form
            onSubmit={handleVerify}
            className="relative overflow-hidden rounded-2xl border border-line bg-card p-8 text-center shadow-2xl"
          >
            <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-accent via-primary to-accent" />

            <div className="relative mx-auto mb-5 grid size-14 place-items-center rounded-2xl border border-accent/30 bg-accent/10 text-accent">
              <ShieldCheck size={26} />
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-accent" />
            </div>

            <h1 className="text-3xl font-semibold tracking-tight text-content">
              Check your email
            </h1>
            <p className="mt-2 text-xs text-muted">
              We've sent a 6-digit verification code to:
            </p>

            <div className="mx-auto mt-3.5 flex w-fit items-center gap-2.5 rounded-full border border-line bg-main px-4 py-1.5 text-xs">
              <Mail size={14} className="text-accent" />
              <span className="font-mono text-content">{email}</span>
              <Link
                to="/register"
                className="font-sans font-medium text-accent underline underline-offset-2 hover:opacity-85"
              >
                Change
              </Link>
            </div>

            <div className="mt-7 text-left">
              <div className="mb-2.5 flex items-center justify-between text-[11px]">
                <span className="font-mono font-medium uppercase tracking-wider text-muted">
                  Verification Code
                </span>
                <span className="font-mono text-accent">Auto-pasting enabled</span>
              </div>

              <OtpInput digits={digits} setDigits={setDigits} />
            </div>

            {error && (
              <p className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={code.length < 6 || loading}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3 text-sm font-medium text-main transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>{loading ? "Verifying..." : "Verify Email"}</span>
              <ArrowRight size={16} />
            </button>

            <div className="mt-6 flex flex-col items-center gap-3.5 border-t border-line pt-5 text-xs">
              <ResendTimer seconds={seconds} onResend={handleResend} />

              <p className="text-[11px] text-muted">
                Can't find it? Check your spam or promotions folder.
              </p>

              <Link
                to="/login"
                className="flex items-center gap-1.5 text-xs text-muted transition hover:text-content"
              >
                <ArrowLeft size={14} />
                <span>Back to sign in</span>
              </Link>
            </div>
          </form>

          <p className="mt-4 text-center text-[11px] text-muted">
            Encrypted 256-bit authentication • Zero repository write permission
          </p>
        </div>
      </main>

      <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-line/60 px-6 py-4 text-[11px] text-muted">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-content">PortfolioX</span>
          <span>•</span>
          <span>AI-Powered Developer Portfolios</span>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <a href="#privacy" className="transition hover:text-content">
            Privacy Policy
          </a>
          <a href="#security" className="transition hover:text-content">
            Security
          </a>
          <a href="#support" className="transition hover:text-content">
            Contact Support
          </a>
          <span>© 2026 PortfolioX Inc.</span>
        </div>
      </footer>
    </div>
  );
}