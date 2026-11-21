const format = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function ResendTimer({ seconds, onResend }) {
  return (
    <p className="text-sm text-muted">
      Didn't receive the code?{" "}
      <button
        type="button"
        disabled={seconds > 0}
        onClick={onResend}
        className="font-medium text-accent disabled:cursor-not-allowed disabled:text-muted"
      >
        Resend
        {seconds > 0 && <span className="font-mono"> in {format(seconds)}</span>}
      </button>
    </p>
  );
}