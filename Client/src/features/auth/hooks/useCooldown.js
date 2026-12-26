import { useCallback, useEffect, useState } from "react";

export default function useCooldown(initialSeconds = 0) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const isActive = secondsLeft > 0;

  useEffect(() => {
    if (!isActive) return;

    const timerId = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [isActive]);

  const start = useCallback((seconds) => {
    const duration = Math.max(0, Math.ceil(Number(seconds) || 0));
    setSecondsLeft(duration);
  }, []);

  const reset = useCallback(() => {
    setSecondsLeft(0);
  }, []);

  return {
    secondsLeft,
    isActive,
    start,
    reset,
  };
}
