/** Format cents as a dollar price. Whole dollars drop the ".00". */
export function formatMoney(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(Math.round(cents));
  const whole = Math.floor(abs / 100);
  const fraction = abs % 100;
  if (fraction === 0) return `${sign}$${whole}`;
  return `${sign}$${whole}.${fraction.toString().padStart(2, "0")}`;
}

export function formatPoints(points: number): string {
  return Math.round(points).toLocaleString("en-US");
}
