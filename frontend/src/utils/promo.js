export const PROMO_CODES = {
  FOODLY20: { rate: 0.2, label: '20% OFF' },
  WELCOME10: { rate: 0.1, label: '10% OFF' },
};

export function getPromoDiscount(code, subtotal) {
  const normalized = (code || '').trim().toUpperCase();
  const promo = PROMO_CODES[normalized];
  if (!promo) {
    return { valid: false, code: '', rate: 0, label: '', discount: 0 };
  }
  const discount = Number((subtotal * promo.rate).toFixed(2));
  return {
    valid: true,
    code: normalized,
    rate: promo.rate,
    label: promo.label,
    discount,
  };
}
