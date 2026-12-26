// A sum of prices can fall just under a whole euro, so it is rounded to the cent first.
export function loyaltyPoints(total) {
  return Math.floor(Math.round(total * 100) / 100);
}
