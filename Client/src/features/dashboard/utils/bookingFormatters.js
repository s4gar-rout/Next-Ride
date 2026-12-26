export function getCarDisplayName(car) {
  if (!car || typeof car !== "object") {
    return "Selected Vehicle";
  }

  const parts = [car.brand, car.model].filter(Boolean);
  return parts.length > 0 ? parts.join(" ") : "Selected Vehicle";
}

export function getCarImageUrl(car) {
  if (!car || !Array.isArray(car.images)) {
    return "";
  }

  return car.images.find((item) => item?.url)?.url || "";
}

export function formatDateTime(dateStr) {
  if (!dateStr) return "—";

  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) {
    return String(dateStr);
  }

  return parsed.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getFinalAgreedFare(booking) {
  const raw =
    booking?.finalAgreedFare ??
    booking?.finalFare ??
    booking?.agreedFare ??
    booking?.finalPrice;

  const numeric = Number(raw);
  if (
    raw !== undefined &&
    raw !== null &&
    raw !== "" &&
    Number.isFinite(numeric) &&
    numeric > 0
  ) {
    return numeric;
  }

  return null;
}

export function getDriverCharge(booking) {
  const raw =
    booking?.driverCharge ??
    booking?.car?.pricing?.driverCharge ??
    booking?.car?.driverCharge;

  const numeric = Number(raw);
  if (
    raw !== undefined &&
    raw !== null &&
    raw !== "" &&
    Number.isFinite(numeric) &&
    numeric >= 0
  ) {
    return numeric;
  }

  return null;
}

export function isBookingCancellable(status) {
  return ["pending", "confirmed"].includes(String(status || "").toLowerCase());
}
