import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { Prompt, PromptVersion } from './types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Debounces a function call with cleanup support
 * Returns the debounced function and a cleanup function
 */
export function debounce<T extends (...args: any[]) => void>(
  func: T,
  delay: number
): { debouncedFn: T; cleanup: () => void } {
  let timeoutId: NodeJS.Timeout | null = null;

  const debouncedFn = ((...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    timeoutId = setTimeout(() => {
      func(...args);
      timeoutId = null;
    }, delay);
  }) as T;

  const cleanup = () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  };

  return { debouncedFn, cleanup };
}

/**
 * Type guard: validates if an object is a valid PromptVersion
 */
export function isValidPromptVersion(obj: any): obj is PromptVersion {
  return (
    obj !== null &&
    typeof obj === 'object' &&
    typeof obj.id === 'string' &&
    typeof obj.versionNumber === 'number' &&
    typeof obj.promptText === 'string' &&
    typeof obj.rating === 'number' &&
    typeof obj.createdAt === 'string' &&
    (obj.codeContext === undefined || typeof obj.codeContext === 'string') &&
    (obj.reviewNotes === undefined || typeof obj.reviewNotes === 'string')
  );
}

/**
 * Type guard: validates if an object is a valid Prompt with versioning
 */
export function isValidPrompt(obj: any): obj is Prompt {
  return (
    obj !== null &&
    typeof obj === 'object' &&
    typeof obj.id === 'string' &&
    typeof obj.title === 'string' &&
    typeof obj.currentVersionId === 'string' &&
    typeof obj.createdAt === 'string' &&
    typeof obj.updatedAt === 'string' &&
    Array.isArray(obj.tags) &&
    obj.tags.every((tag: any) => typeof tag === 'string') &&
    Array.isArray(obj.versions) &&
    obj.versions.length > 0 &&
    obj.versions.every((v: any) => isValidPromptVersion(v)) &&
    (obj.projectId === undefined || typeof obj.projectId === 'string')
  );
}

/**
 * Safely calculates the maximum value from an array of numbers
 * Returns defaultValue if array is empty or contains no valid numbers
 */
export function safeMax(numbers: number[], defaultValue: number = 0): number {
  if (!Array.isArray(numbers) || numbers.length === 0) {
    return defaultValue;
  }

  const validNumbers = numbers.filter(n => typeof n === 'number' && !isNaN(n));

  if (validNumbers.length === 0) {
    return defaultValue;
  }

  return Math.max(...validNumbers);
}

/**
 * Estimates the size of an object when serialized to JSON (in bytes)
 */
export function estimateDataSize(data: any): number {
  try {
    const jsonString = JSON.stringify(data);
    // Each character is roughly 2 bytes in UTF-16
    return new Blob([jsonString]).size;
  } catch (error) {
    console.error('Error estimating data size:', error);
    return 0;
  }
}

/**
 * Checks if data size is approaching localStorage quota
 * Returns true if size is over threshold (default 4MB, warn at 3.5MB)
 */
export function isApproachingQuota(dataSize: number, warnThreshold: number = 3.5 * 1024 * 1024): boolean {
  return dataSize >= warnThreshold;
}

/**
 * Gets the localStorage quota limit (typically 5-10MB, we use conservative 4MB)
 */
export const LOCALSTORAGE_QUOTA_LIMIT = 4 * 1024 * 1024; // 4MB conservative limit
