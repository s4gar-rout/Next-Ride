const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const formatINR = (amount) => {
  const num = Number(amount);
  if (!Number.isFinite(num)) return "\u20B90";
  return inrFormatter.format(num);
};

export default formatINR;
