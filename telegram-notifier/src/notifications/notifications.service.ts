import { Injectable, Logger } from '@nestjs/common';
import { TelegramService } from './telegram.service';
import { Notification } from './interfaces/notification.interface';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private readonly telegramService: TelegramService) {}

  async processNotification(notification: Notification): Promise<void> {
    this.logger.log(
      `Processing notification for eventId=${notification.eventId} type=${notification.eventType}`,
    );

    const text = this.formatTelegramMessage(notification);

    await this.telegramService.sendMessage(text);

    this.logger.log(
      `Notification sent to Telegram for eventId=${notification.eventId}`,
    );
  }

  private formatTelegramMessage(notification: Notification): string {
    const payloadStr = JSON.stringify(notification.originalPayload, null, 2);

    return (
      `<b>Event Notification</b>\n\n` +
      `<b>Event ID:</b> <code>${notification.eventId}</code>\n` +
      `<b>Type:</b> <code>${notification.eventType}</code>\n` +
      `<b>Processed At:</b> ${notification.processedAt}\n\n` +
      `<b>Message:</b>\n${notification.message}\n\n` +
      `<b>Payload:</b>\n<pre>${payloadStr}</pre>`
    );
  }
}
