export function applyCoupon(total, coupon) {
  const discount = coupon.type === "percentage" ? (total * coupon.value) / 100 : coupon.value;
  return Math.max(0, Math.round((total - discount) * 100) / 100);
}
