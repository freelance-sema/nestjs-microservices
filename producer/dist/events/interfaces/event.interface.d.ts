export interface Event {
    id: string;
    type: string;
    payload: Record<string, unknown>;
    source?: string;
    timestamp: string;
}
export interface EventPublishResult {
    id: string;
    status: 'published';
    timestamp: string;
}
