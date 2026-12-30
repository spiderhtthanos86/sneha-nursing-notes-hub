const CURRENCY_SYMBOL = import.meta.env.VITE_CURRENCY_SYMBOL || "$";

export const formatPrice = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return `${CURRENCY_SYMBOL}0.00`;
  return `${CURRENCY_SYMBOL}${num.toFixed(2)}`;
};
