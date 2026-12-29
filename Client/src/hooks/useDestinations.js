import { useCallback, useEffect, useMemo, useState } from "react";
import { getDestinations } from "../services/destination.service";

export default function useDestinations({ localOnly = false } = {}) {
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

  const destinations = useMemo(() => {
    if (loading) return [];
    if (!localOnly) return state.destinations;

    return state.destinations
      .filter((dest) => Number(dest.localPackageCount) > 0)
      .map((dest) => ({
        ...dest,
        totalPackages: dest.localPackageCount,
        startingPrice:
          dest.localStartingPrice !== undefined
            ? dest.localStartingPrice
            : dest.startingPrice,
      }));
  }, [loading, localOnly, state.destinations]);

  return {
    destinations,
    loading,
    error: loading ? null : state.error,
    refresh,
  };
}
