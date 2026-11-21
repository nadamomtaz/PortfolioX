import { useRef } from "react";

export default function OtpInput({ digits, setDigits }) {
  const refs = useRef([]);

  const handleChange = (i, value) => {
    if (!/^\d?$/.test(value)) return;
    setDigits((d) => d.map((x, idx) => (idx === i ? value : x)));
    if (value) refs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === "Backspace" && !digits[i]) refs.current[i - 1]?.focus();
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, digits.length);
    setDigits(digits.map((_, i) => pasted[i] ?? ""));
    refs.current[Math.min(pasted.length, digits.length - 1)]?.focus();
  };

  return (
    <div dir="ltr" className="flex justify-between gap-2" onPaste={handlePaste}>
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => (refs.current[i] = el)}
          value={digit}
          autoFocus={i === 0}
          inputMode="numeric"
          maxLength={1}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          className="h-14 w-12 rounded-xl border border-line bg-main text-center font-mono text-xl text-content outline-none transition focus:border-accent"
        />
      ))}
    </div>
  );
}