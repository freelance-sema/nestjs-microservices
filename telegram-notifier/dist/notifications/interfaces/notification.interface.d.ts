export interface Notification {
    eventId: string;
    eventType: string;
    message: string;
    processedAt: string;
    originalPayload: Record<string, unknown>;
}
export interface TelegramSendMessageRequest {
    chat_id: string;
    text: string;
    parse_mode?: 'HTML' | 'Markdown' | 'MarkdownV2';
}
export interface TelegramSendMessageResponse {
    ok: boolean;
    result?: {
        message_id: number;
        chat: {
            id: number;
        };
        text: string;
        date: number;
    };
    error_code?: number;
    description?: string;
}
