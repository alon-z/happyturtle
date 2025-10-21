export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function getCurrentTimestamp(): string {
  return new Date().toISOString();
}

export function createEntityBase<T>(
  data: T,
  additionalFields?: Record<string, unknown>
): T & { id: string; createdAt: string; updatedAt: string } {
  const now = getCurrentTimestamp();
  return {
    ...data,
    ...additionalFields,
    id: generateId(),
    createdAt: now,
    updatedAt: now,
  } as T & { id: string; createdAt: string; updatedAt: string };
}

export function updateEntityTimestamp<T extends { updatedAt: string }>(entity: T): T {
  return {
    ...entity,
    updatedAt: getCurrentTimestamp(),
  };
}
