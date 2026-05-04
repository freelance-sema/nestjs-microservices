import { TelegramSendMessageResponse } from './interfaces/notification.interface';
export declare class TelegramService {
    private readonly logger;
    private readonly httpClient;
    private readonly botToken;
    private readonly chatId;
    constructor();
    sendMessage(text: string): Promise<TelegramSendMessageResponse>;
}
