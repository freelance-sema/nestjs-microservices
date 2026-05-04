import { Controller, Logger } from '@nestjs/common';
import {
  Ctx,
  MessagePattern,
  Payload,
  RmqContext,
} from '@nestjs/microservices';
import { NotificationsService } from './notifications.service';
import { Notification } from './interfaces/notification.interface';

@Controller()
export class NotificationsController {
  private readonly logger = new Logger(NotificationsController.name);

  constructor(private readonly notificationsService: NotificationsService) {}

  @MessagePattern('notifications')
  async handleNotification(
    @Payload() notification: Notification,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    const channel = context.getChannelRef();
    const originalMessage = context.getMessage();

    this.logger.log(
      `Received notification for eventId=${notification.eventId} type=${notification.eventType}`,
    );

    try {
      await this.notificationsService.processNotification(notification);

      channel.ack(originalMessage);
      this.logger.log(`ACK sent for notification eventId=${notification.eventId}`);
    } catch (error) {
      this.logger.error(
        `Failed to process notification eventId=${notification.eventId}: ${error.message}`,
        error.stack,
      );

      const requeue = !originalMessage.fields?.redelivered;

      channel.nack(originalMessage, false, requeue);

      if (requeue) {
        this.logger.warn(
          `NACK with requeue for notification eventId=${notification.eventId}`,
        );
      } else {
        this.logger.error(
          `NACK without requeue (dead letter) for notification eventId=${notification.eventId}`,
        );
      }
    }
  }
}
