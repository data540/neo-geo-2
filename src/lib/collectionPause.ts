// Explicit opt-in; callers that only read stored data do not use this guard.
export const COLLECTION_PAUSED_MESSAGE = "La recogida de datos de Mentio está pausada.";

export function isCollectionEnabled(): boolean {
  return process.env.MENTIO_COLLECTION_ENABLED === "true";
}

export function assertCollectionEnabled(): void {
  if (!isCollectionEnabled()) throw new Error(COLLECTION_PAUSED_MESSAGE);
}

export function collectionFetch(...args: Parameters<typeof fetch>): ReturnType<typeof fetch> {
  assertCollectionEnabled();
  return fetch(...args);
}
