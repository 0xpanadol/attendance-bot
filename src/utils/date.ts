/**
 * Date utility functions
 */

/**
 * Calculate date exactly N days before the given date
 */
export function getDateMinusDays(date: Date, days: number): string {
  const result = new Date(date);
  result.setDate(result.getDate() - days);
  return result.toISOString().split("T")[0];
}

/**
 * Get current date in YYYY-MM-DD format
 */
export function getCurrentDate(): string {
  return new Date().toISOString().split("T")[0];
}

/**
 * Format a date string for display
 */
export function formatDateForDisplay(dateString: string): string {
  return new Date(dateString).toLocaleDateString();
}

/**
 * Calculate days between two dates
 */
export function daysBetween(date1: Date, date2: Date): number {
  const diffTime = Math.abs(date2.getTime() - date1.getTime());
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Calculate days since a given date
 */
export function daysSince(dateString: string): number | string {
  if (!dateString) return "∞";
  
  const date = new Date(dateString);
  const now = new Date();
  return Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
}
