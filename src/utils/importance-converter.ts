/**
 * Convert numeric importance (1-5) to star string
 * @param value - Importance level 1-5
 * @returns Star string like "★★★☆☆"
 */
export function importanceToStars(value: number): string {
  const clamped = Math.max(1, Math.min(5, Math.round(value)));
  const filled = '★'.repeat(clamped);
  const empty = '☆'.repeat(5 - clamped);
  return filled + empty;
}
