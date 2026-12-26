
import { useCallback, useEffect, useState } from "react";
import { getCars } from "../services/car.service";

export default function useCars(params = {}) {
  const [cars, setCars] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryKey, setRetryKey] = useState(0);

  const refresh = useCallback(() => {
    setRetryKey((previous) => previous + 1);
  }, []);

  const page = params.page ?? 1;
  const limit = params.limit ?? 6;
  const category = params.category ?? "";
  const fuelType = params.fuelType ?? "";
  const seatingCapacity = params.seatingCapacity ?? "";
  const search = params.search ?? "";

  useEffect(() => {
    const controller = new AbortController();

    const fetchCars = async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await getCars(
          {
            page,
            limit,
            ...(category && { category }),
            ...(fuelType && { fuelType }),
            ...(seatingCapacity && { seatingCapacity }),
            ...(search && { search }),
          },
          controller.signal
        );

        setCars(result.cars);
        setPagination(result.pagination);
      } catch (err) {
        if (controller.signal.aborted) return;

        setCars([]);
        setPagination(null);
        setError(err.message || "Unable to load cars.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchCars();

    return () => controller.abort();
  }, [
    page,
    limit,
    category,
    fuelType,
    seatingCapacity,
    search,
    retryKey,
  ]);

  return {
    cars,
    pagination,
    loading,
    error,
    refresh,
  };
}
