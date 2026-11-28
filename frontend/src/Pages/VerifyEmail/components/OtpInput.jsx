import { useRef } from "react";

export default function OtpInput({ digits, setDigits }) {
  const refs = useRef([]);

  const handleChange = (i, value) => {
    if (!/^\d?$/.test(value)) return;
    setDigits((d) => d.map((x, idx) => (idx === i ? value : x)));
    if (value && i < refs.current.length - 1) {
      refs.current[i + 1]?.focus();
    }
  };

  const handleKeyDown = (i, e) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      refs.current[i - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, digits.length);
    if (!pasted) return;
    setDigits(digits.map((_, i) => pasted[i] || ""));
    const nextIdx = Math.min(pasted.length - 1, digits.length - 1);
    refs.current[nextIdx]?.focus();
  };

  return (
    <div
      dir="ltr"
      className="flex justify-between gap-2"
      onPaste={handlePaste}
    >
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          autoFocus={i === 0}
          maxLength={1}
          value={digit}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          aria-label={`Verification digit ${i + 1}`}
          className={`h-14 w-12 rounded-xl border bg-main text-center font-mono text-xl font-semibold text-content outline-none transition ${
            digit
              ? "border-accent ring-1 ring-accent/30"
              : "border-line focus:border-accent"
          }`}
        />
      ))}
    </div>
  );
}