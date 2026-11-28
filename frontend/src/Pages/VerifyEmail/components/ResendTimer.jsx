const format = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function ResendTimer({ seconds, onResend }) {
  return (
    <p className="flex items-center justify-center gap-2 text-xs text-muted">
      <span>Didn't receive the code?</span>
      <button
        type="button"
        disabled={seconds > 0}
        onClick={onResend}
        className="rounded-md border border-line bg-main px-2.5 py-1 font-mono text-[11px] font-medium text-accent transition hover:border-accent/50 disabled:cursor-not-allowed disabled:opacity-80"
      >
        {seconds > 0 ? `Resend in ${format(seconds)}` : "Resend code"}
      </button>
    </p>
  );
}