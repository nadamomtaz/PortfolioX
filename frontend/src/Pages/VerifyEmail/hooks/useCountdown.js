import { useEffect, useState } from "react";

const KEY = "otp_resend_at";
const COOLDOWN = 180;

const remaining = () =>
  Math.max(0, Math.round((Number(localStorage.getItem(KEY)) - Date.now()) / 1000));

const start = () => {
  localStorage.setItem(KEY, Date.now() + COOLDOWN * 1000);
  return COOLDOWN;
};

export default function useCountdown() {
  const [seconds, setSeconds] = useState(() =>
    localStorage.getItem(KEY) ? remaining() : start()
  );

  useEffect(() => {
    if (!seconds) return;
    const id = setTimeout(() => setSeconds(remaining()), 1000);
    return () => clearTimeout(id);
  }, [seconds]);

  return { seconds, restart: () => setSeconds(start()) };
}