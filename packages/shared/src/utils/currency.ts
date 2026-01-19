const DEFAULT_CURRENCY = "USD";
const DEFAULT_LOCALE = "en-US";

export function formatCurrency(
  amount: number,
  currency = DEFAULT_CURRENCY,
  locale = DEFAULT_LOCALE
): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(amount / 100);
}

export function parseCurrency(value: string): number {
  const cleaned = value.replace(/[^0-9.-]/g, "");
  return Math.round(parseFloat(cleaned) * 100);
}

export function convertCurrency(
  amount: number,
  fromRate: number,
  toRate: number
): number {
  return Math.round((amount / fromRate) * toRate);
}
