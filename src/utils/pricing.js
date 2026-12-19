import { formatExpiryDate, formatINR } from './currency.js';

export const FREE_DELIVERY_THRESHOLD = 999; // Free delivery strictly ABOVE ₹999
export const DELIVERY_FEE = 49;
export const COD_MAX_AMOUNT = 5000; // COD only for orders strictly UNDER ₹5,000

export function isCouponExpired(coupon, now = new Date()) {
  if (!coupon?.expiry) return false;
  const endOfDayIST = new Date(`${coupon.expiry}T23:59:59+05:30`);
  return now.getTime() > endOfDayIST.getTime();
}

export function calculateCouponDiscount(coupon, subtotal) {
  if (!coupon || subtotal <= 0) return 0;
  if (isCouponExpired(coupon)) return 0;
  if (subtotal < coupon.minOrder) return 0;

  if (coupon.type === 'flat') {
    return Math.min(coupon.value, subtotal);
  }

  if (coupon.type === 'percent') {
    const raw = Math.round((subtotal * coupon.value) / 100);
    const capped = coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
    return Math.min(capped, subtotal);
  }

  return 0;
}

export function getCouponStatus(coupon, subtotal, now = new Date()) {
  if (!coupon) {
    return { eligible: false, discount: 0, reason: 'Coupon not found.' };
  }

  if (isCouponExpired(coupon, now)) {
    return {
      eligible: false,
      discount: 0,
      reason: `Expired on ${formatExpiryDate(coupon.expiry)}`,
    };
  }

  if (subtotal < coupon.minOrder) {
    const shortfall = coupon.minOrder - subtotal;
    return {
      eligible: false,
      discount: 0,
      reason: `Add ${formatINR(shortfall)} more to unlock`,
    };
  }

  const discount = calculateCouponDiscount(coupon, subtotal);
  return { eligible: true, discount, reason: null };
}

export function findBestCoupon(coupons, subtotal, now = new Date()) {
  let best = null;
  let maxDiscount = 0;

  for (const coupon of coupons) {
    const status = getCouponStatus(coupon, subtotal, now);
    if (status.eligible && status.discount > maxDiscount) {
      maxDiscount = status.discount;
      best = coupon;
    }
  }

  return best ? { coupon: best, discount: maxDiscount } : null;
}

export function calculateTotals(cartItems, appliedCoupon = null, now = new Date()) {
  const totalItems = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const totalMrp = cartItems.reduce((sum, item) => sum + item.mrp * item.qty, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const productDiscount = Math.max(0, totalMrp - subtotal);

  const couponStatus = appliedCoupon
    ? getCouponStatus(appliedCoupon, subtotal, now)
    : { eligible: false, discount: 0, reason: null };

  const couponDiscount = couponStatus.eligible ? couponStatus.discount : 0;
  const activeCoupon = couponStatus.eligible ? appliedCoupon : null;

  const isFreeDelivery = subtotal > FREE_DELIVERY_THRESHOLD;
  const deliveryFee = subtotal === 0 ? 0 : isFreeDelivery ? 0 : DELIVERY_FEE;
  const amountForFreeDelivery =
    subtotal === 0 || isFreeDelivery ? 0 : FREE_DELIVERY_THRESHOLD + 1 - subtotal;

  const amountPayable = Math.max(0, subtotal - couponDiscount) + deliveryFee;
  const totalSavings = productDiscount + couponDiscount;
  const isCodAllowed = amountPayable > 0 && amountPayable < COD_MAX_AMOUNT;

  return {
    totalItems,
    totalMrp,
    subtotal,
    productDiscount,
    couponDiscount,
    activeCoupon,
    deliveryFee,
    isFreeDelivery,
    amountForFreeDelivery,
    amountPayable,
    totalSavings,
    isCodAllowed,
  };
}