import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Mail, ShieldCheck } from "lucide-react";
import PublicNavbar from "../Homes/components/PublicNavbar";
import Footer from "../Homes/components/Footer";
import OtpInput from "./components/OtpInput";
import ResendTimer from "./components/ResendTimer";
import useCountdown from "./hooks/useCountdown";
import { resendCode, verifyEmail } from "./api";

const EMPTY = Array(6).fill("");

export default function VerifyEmail() {
  const navigate = useNavigate();
  const [email] = useState(() => localStorage.getItem("pending_email"));
  const [digits, setDigits] = useState(EMPTY);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { seconds, restart } = useCountdown();
  const code = digits.join("");

  if (!email) return <Navigate to="/register" replace />;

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
    setError(err.message);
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
      setError(err.message);
    }
  };

  return (
       <div className="flex min-h-screen flex-col bg-main">
      <PublicNavbar>
        <span className="text-muted">Already confirmed?</span>
        <Link
          to="/login"
          className="flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 text-content transition hover:text-muted"
        >
          Log in <ArrowRight size={16} />
        </Link>
      </PublicNavbar>

      <main className="grid flex-1 place-items-center px-6 py-10">
        <form
          onSubmit={handleVerify}
          className="relative w-full max-w-md overflow-hidden rounded-2xl border border-line bg-card p-8 text-center"
        >
          <div className="absolute inset-x-0 top-0 h-0.5 bg-linear-to-r from-accent to-primary" />

          <div className="mx-auto mb-5 grid size-16 place-items-center rounded-2xl border border-line bg-main text-accent">
            <ShieldCheck size={28} />
          </div>

          <h1 className="text-3xl font-semibold text-content">Check your email</h1>
          <p className="mt-2 text-sm text-muted">We've sent a 6-digit verification code to:</p>

          <div className="mx-auto mt-4 flex w-fit items-center gap-3 rounded-full border border-line bg-main px-4 py-2 font-mono text-sm text-content">
            <Mail size={16} className="text-accent" />
            {email}
            <Link to="/register" className="font-sans text-accent underline">
              Change
            </Link>
          </div>

          <p className="mb-3 mt-8 text-left text-xs font-medium uppercase tracking-wider text-muted">
            Verification code
          </p>
          <OtpInput digits={digits} setDigits={setDigits} />

          {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={code.length < 6 || loading}
            className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3 font-medium text-main transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Verify Email"} <ArrowRight size={16} />
          </button>

          <div className="mt-6 flex flex-col items-center gap-4 border-t border-line pt-6">
            <ResendTimer seconds={seconds} onResend={handleResend} />
            <p className="text-xs text-muted">Can't find it? Check your spam or promotions folder.</p>
            <Link to="/login" className="flex items-center gap-2 text-sm text-muted transition hover:text-content">
              <ArrowLeft size={16} /> Back to sign in
            </Link>
          </div>
        </form>
      </main>

      <Footer />
    </div>

  );
}