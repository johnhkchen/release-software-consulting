const DEFAULT_LOCALE = "en-US";

export function formatDate(
  date: Date | string,
  options?: Intl.DateTimeFormatOptions,
  locale = DEFAULT_LOCALE
): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    ...options,
  }).format(d);
}

export function parseDate(value: string): Date {
  return new Date(value);
}

export function getRelativeTime(
  date: Date | string,
  locale = DEFAULT_LOCALE
): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diffMs = d.getTime() - now.getTime();
  const diffSecs = Math.round(diffMs / 1000);
  const diffMins = Math.round(diffSecs / 60);
  const diffHours = Math.round(diffMins / 60);
  const diffDays = Math.round(diffHours / 24);

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });

  if (Math.abs(diffDays) >= 1) {
    return rtf.format(diffDays, "day");
  }
  if (Math.abs(diffHours) >= 1) {
    return rtf.format(diffHours, "hour");
  }
  if (Math.abs(diffMins) >= 1) {
    return rtf.format(diffMins, "minute");
  }
  return rtf.format(diffSecs, "second");
}
