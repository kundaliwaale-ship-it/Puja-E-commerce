/**
 * Merge conditional class names cleanly without extra dependencies.
 */
export function cn(...inputs: Array<string | false | null | undefined>): string {
  return inputs.filter(Boolean).join(" ");
}

/**
 * Format an integer amount in paise (or smallest currency unit) to INR.
 * Keeps currency formatting consistent across storefront and admin.
 */
export function formatInrFromPaise(amountPaise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amountPaise / 100);
}
