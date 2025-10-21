export function validateRequired(
  value: string,
  fieldName: string
): { valid: boolean; error?: string } {
  if (!value.trim()) {
    return { valid: false, error: `${fieldName} is required` };
  }
  return { valid: true };
}

export function normalizeString(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed || undefined;
}
