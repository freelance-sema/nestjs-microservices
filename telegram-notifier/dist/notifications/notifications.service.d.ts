import { TelegramService } from './telegram.service';
import { Notification } from './interfaces/notification.interface';
export declare class NotificationsService {
    private readonly telegramService;
    private readonly logger;
    constructor(telegramService: TelegramService);
    processNotification(notification: Notification): Promise<void>;
    private formatTelegramMessage;
}
