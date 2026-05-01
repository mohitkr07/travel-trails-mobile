/**
 * Timezone-safe date and time formatting utilities.
 *
 * All dates from the API are in UTC. These helpers convert them
 * to IST (or the device locale) for display.
 */

const IST_LOCALE = "en-IN";
const IST_TZ = "Asia/Kolkata";

/**
 * Format a date string as a human-readable date.
 * Example: "Mon, 15 Jun 2026"
 */
export function formatDate(
  dateStr: string,
  options?: Intl.DateTimeFormatOptions,
): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString(IST_LOCALE, {
    timeZone: IST_TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    ...options,
  });
}

/**
 * Format a date string as a short date.
 * Example: "15 Jun"
 */
export function formatShortDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString(IST_LOCALE, {
    timeZone: IST_TZ,
    day: "numeric",
    month: "short",
  });
}

/**
 * Format a time string (HH:mm or ISO).
 * Example: "2:30 PM"
 */
export function formatTime(timeStr: string): string {
  // Handle HH:mm format
  if (/^\d{2}:\d{2}$/.test(timeStr)) {
    const [h, m] = timeStr.split(":").map(Number);
    const period = h >= 12 ? "PM" : "AM";
    const hour12 = h % 12 || 12;
    return `${hour12}:${m.toString().padStart(2, "0")} ${period}`;
  }

  return new Date(timeStr).toLocaleTimeString(IST_LOCALE, {
    timeZone: IST_TZ,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Format a date + time together.
 * Example: "Mon, 15 Jun 2026 at 2:30 PM"
 */
export function formatDateTime(dateStr: string): string {
  const d = new Date(dateStr);
  const date = d.toLocaleDateString(IST_LOCALE, {
    timeZone: IST_TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const time = d.toLocaleTimeString(IST_LOCALE, {
    timeZone: IST_TZ,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  return `${date} at ${time}`;
}

/**
 * Format a price amount with INR currency.
 * Example: "₹1,23,456"
 */
export function formatPrice(
  amount: number,
  currency: string = "INR",
): string {
  if (currency === "INR") {
    return `₹${amount.toLocaleString("en-IN")}`;
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Relative time from now.
 * Example: "2 hours ago", "in 3 days"
 */
export function formatRelativeTime(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMs < 0) {
    // Future
    const absDays = Math.abs(diffDays);
    if (absDays === 0) return "Today";
    if (absDays === 1) return "Tomorrow";
    return `in ${absDays} days`;
  }

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 30) return `${diffDays}d ago`;
  return formatShortDate(dateStr);
}
