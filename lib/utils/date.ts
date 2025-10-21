import { format } from 'date-fns';

/**
 * Format a date string or timestamp consistently
 */
export function formatDate(
  date: string | number | Date,
  formatStr: string = 'PPP'
): string {
  try {
    const dateObj = typeof date === 'string' || typeof date === 'number'
      ? new Date(date)
      : date;

    if (isNaN(dateObj.getTime())) {
      return 'Invalid date';
    }

    return format(dateObj, formatStr);
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Invalid date';
  }
}

/**
 * Format a date as a relative time (e.g., "2 hours ago")
 */
export function formatRelativeDate(date: string | number | Date): string {
  try {
    const dateObj = typeof date === 'string' || typeof date === 'number'
      ? new Date(date)
      : date;

    if (isNaN(dateObj.getTime())) {
      return 'Invalid date';
    }

    const now = new Date();
    const diffMs = now.getTime() - dateObj.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    if (diffSec < 60) return 'just now';
    if (diffMin < 60) return `${diffMin} minute${diffMin !== 1 ? 's' : ''} ago`;
    if (diffHour < 24) return `${diffHour} hour${diffHour !== 1 ? 's' : ''} ago`;
    if (diffDay < 30) return `${diffDay} day${diffDay !== 1 ? 's' : ''} ago`;

    return formatDate(dateObj, 'PP');
  } catch (error) {
    console.error('Error formatting relative date:', error);
    return 'Invalid date';
  }
}

/**
 * Format a date for display in lists (short format)
 */
export function formatListDate(date: string | number | Date): string {
  return formatDate(date, 'PP');
}

/**
 * Format a date for display in details (full format)
 */
export function formatDetailDate(date: string | number | Date): string {
  return formatDate(date, 'PPP');
}

/**
 * Format a date with time
 */
export function formatDateTime(date: string | number | Date): string {
  return formatDate(date, 'PPp');
}
