import { useCallback, useEffect, useState } from "react";
import { getDestinations } from "../services/destination.service";

export default function useDestinations() {
  const [retryKey, setRetryKey] = useState(0);
  const [state, setState] = useState({
    loadedKey: -1,
    destinations: [],
    error: null,
  });

  const refresh = useCallback(() => {
    setRetryKey((previous) => previous + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    getDestinations(controller.signal)
      .then((destinations) => {
        if (controller.signal.aborted) return;
        setState({
          loadedKey: retryKey,
          destinations,
          error: null,
        });
      })
      .catch((err) => {
        if (
          controller.signal.aborted ||
          err.name === "CanceledError" ||
          err.name === "AbortError"
        ) {
          return;
        }
        setState({
          loadedKey: retryKey,
          destinations: [],
          error: err.message || "Unable to load destinations.",
        });
      });

    return () => controller.abort();
  }, [retryKey]);

  const loading = state.loadedKey !== retryKey;

  return {
    destinations: loading ? [] : state.destinations,
    loading,
    error: loading ? null : state.error,
    refresh,
  };
}
