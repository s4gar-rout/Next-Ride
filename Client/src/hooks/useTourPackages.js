
import { useCallback, useEffect, useState } from "react";
import { getTourPackages } from "../services/package.service";

export default function useTourPackages(params = {}) {
  const [packages, setPackages] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryKey, setRetryKey] = useState(0);

  const refresh = useCallback(() => {
    setRetryKey((previous) => previous + 1);
  }, []);

  const page = params.page ?? 1;
  const limit = params.limit ?? 3;
  const search = params.search ?? "";

  useEffect(() => {
    const controller = new AbortController();

    const fetchPackages = async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await getTourPackages(
          {
            page,
            limit,
            ...(search && { search }),
          },
          controller.signal
        );

        setPackages(result.packages);
        setPagination(result.pagination);
      } catch (err) {
        if (controller.signal.aborted) return;

        setPackages([]);
        setPagination(null);
        setError(err.message || "Unable to load tour packages.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchPackages();

    return () => controller.abort();
  }, [page, limit, search, retryKey]);

  return {
    packages,
    pagination,
    loading,
    error,
    refresh,
  };
}
