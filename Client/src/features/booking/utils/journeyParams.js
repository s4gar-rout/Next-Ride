export function readJourneyParams(searchParams) {
  const pickup = (searchParams.get("pickup") || "").trim();
  const drop = (searchParams.get("drop") || "").trim();
  const date = (searchParams.get("date") || "").trim();
  const rawTripType = searchParams.get("tripType");
  const tripType =
    rawTripType === "round-trip" || rawTripType === "one-way"
      ? rawTripType
      : "";
  const rawKm = searchParams.get("totalKm") || "";
  const numericKm = Number(rawKm);
  const totalKm =
    rawKm !== "" && Number.isFinite(numericKm) && numericKm > 0
      ? String(numericKm)
      : "";

  return {
    pickup,
    drop,
    date,
    tripType,
    totalKm,
  };
}

export function hasAnyJourneyParam(journey) {
  return Boolean(
    journey.pickup ||
      journey.drop ||
      journey.date ||
      journey.tripType ||
      journey.totalKm
  );
}

export function buildJourneySearchParams(journey, extra = {}) {
  const params = new URLSearchParams();

  Object.entries(extra).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      params.set(key, String(value).trim());
    }
  });

  if (journey.pickup) params.set("pickup", journey.pickup);
  if (journey.drop) params.set("drop", journey.drop);
  if (journey.date) params.set("date", journey.date);
  if (journey.tripType) params.set("tripType", journey.tripType);
  if (journey.totalKm) params.set("totalKm", journey.totalKm);

  return params;
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return "";

  const parsed = new Date(
    dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`
  );

  if (Number.isNaN(parsed.getTime())) {
    return dateStr;
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatTripType(tripType) {
  if (tripType === "local-package") return "Local Package";
  if (tripType === "tour-package") return "Tour Package";
  return tripType === "round-trip" ? "Round Trip" : "One Way";
}

export function formatCurrency(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) {
    return "Enquire";
  }

  return `₹${amount.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
}

export function getTodayDateString() {
  const today = new Date();
  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
}
