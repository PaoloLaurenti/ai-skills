export function applyCoupon(total, coupon) {
  return Math.max(0, total - coupon.value);
}
