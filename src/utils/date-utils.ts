/**
 * Get current date in JST timezone
 * GAS runs in project timezone (Asia/Tokyo)
 */
export function getJSTDate(): Date {
  return new Date();
}

/**
 * Format date as YYYYMMDD for page titles
 */
export function formatDateForTitle(date: Date = getJSTDate()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

/**
 * Format date as ISO string for Notion API
 */
export function toISOString(date: Date = getJSTDate()): string {
  return date.toISOString();
}
