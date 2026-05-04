export interface Event {
    id: string;
    type: string;
    payload: Record<string, unknown>;
    source?: string;
    timestamp: string;
}
export interface Notification {
    eventId: string;
    eventType: string;
    message: string;
    processedAt: string;
    originalPayload: Record<string, unknown>;
}
