import { useEffect, useState } from "react";
import { LAUNCH_TARGET_TIMESTAMP } from "../../../config/launchConfig";

function calculateRemaining(targetTimestamp) {
  const diffMs = Math.max(0, targetTimestamp - Date.now());
  const isLive = diffMs <= 0;

  if (isLive) {
    return {
      days: "00",
      hours: "00",
      minutes: "00",
      seconds: "00",
      isLive: true,
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days: String(days).padStart(2, "0"),
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
    isLive: false,
  };
}

export default function useLaunchCountdown(targetTimestamp = LAUNCH_TARGET_TIMESTAMP) {
  const [timeLeft, setTimeLeft] = useState(() =>
    calculateRemaining(targetTimestamp)
  );

  useEffect(() => {
    let intervalId = null;

    const syncCountdown = () => {
      const next = calculateRemaining(targetTimestamp);
      setTimeLeft((prev) => {
        if (
          prev.days === next.days &&
          prev.hours === next.hours &&
          prev.minutes === next.minutes &&
          prev.seconds === next.seconds &&
          prev.isLive === next.isLive
        ) {
          return prev;
        }
        return next;
      });

      if (next.isLive && intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    };

    syncCountdown();
    intervalId = window.setInterval(syncCountdown, 1000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        syncCountdown();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", syncCountdown);

    return () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", syncCountdown);
    };
  }, [targetTimestamp]);

  return timeLeft;
}
