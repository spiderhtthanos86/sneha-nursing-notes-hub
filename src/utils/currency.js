const CURRENCY_SYMBOL = import.meta.env.VITE_CURRENCY_SYMBOL || "₹";

export const formatPrice = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) return `${CURRENCY_SYMBOL}0.00`;
  return `${CURRENCY_SYMBOL}${num.toFixed(2)}`;
};

export const getPricing = (product) => {
  const price = Number(product?.price) || 0;
  const discountPrice = Number(product?.discountPrice) || 0;
  const hasDiscount = discountPrice > 0 && discountPrice < price;
  const effectivePrice = hasDiscount ? discountPrice : price;
  const discountPercent = hasDiscount
    ? Math.round(((price - discountPrice) / price) * 100)
    : 0;

  return { price, discountPrice, hasDiscount, effectivePrice, discountPercent };
};
