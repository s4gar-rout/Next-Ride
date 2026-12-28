import { useCallback, useEffect, useState } from "react";
import { getCars } from "../services/car.service";

export default function useCars(params = {}) {
  const [cars, setCars] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const serializedParams = JSON.stringify(params);

  const refresh = useCallback(() => {
    setReloadKey((previous) => previous + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const fetchCars = async () => {
      try {
        setLoading(true);
        setError(null);

        const parsedParams = JSON.parse(serializedParams);
        const response = await getCars(parsedParams, controller.signal);

        setCars(response.cars);
        setPagination(response.pagination);
      } catch (err) {
        if (err.name === "CanceledError" || err.name === "AbortError") {
          return;
        }

        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to fetch cars."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchCars();

    return () => controller.abort();
  }, [reloadKey, serializedParams]);

  return {
    cars,
    pagination,
    loading,
    error,
    refresh,
  };
}
