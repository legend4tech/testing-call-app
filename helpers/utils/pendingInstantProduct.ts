/**
 * Pending instant product payload set by InstantProduct screen before navigating back.
 * ChatBoard reads and consumes this on focus so the vendor sees their sent message
 * even when the event fires before the screen has mounted.
 */
let pending: { conversationId: string; payload: any } | null = null;

export function setPendingInstantProduct(conversationId: string, payload: any): void {
  pending = { conversationId, payload };
}

export function getAndClearPendingInstantProduct(conversationId: string): any | null {
  if (!pending || pending.conversationId !== conversationId) return null;
  const payload = pending.payload;
  pending = null;
  return payload;
}
