import { Injectable, Inject, Logger, OnModuleInit } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom, timeout, retry } from 'rxjs';
import { Event, Notification } from './interfaces/event.interface';

@Injectable()
export class EventsService implements OnModuleInit {
  private readonly logger = new Logger(EventsService.name);

  constructor(
    @Inject('NOTIFICATIONS_SERVICE') private readonly notificationsClient: ClientProxy,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.connectWithRetry();
  }

  private async connectWithRetry(attempts = 5): Promise<void> {
    for (let attempt = 1; attempt <= attempts; attempt++) {
      try {
        await this.notificationsClient.connect();
        this.logger.log('Connected to RabbitMQ notifications queue');
        return;
      } catch (error) {
        this.logger.warn(
          `RabbitMQ connection attempt ${attempt}/${attempts} failed: ${error.message}`,
        );
        if (attempt < attempts) {
          await new Promise((resolve) => setTimeout(resolve, 3000 * attempt));
        }
      }
    }
    this.logger.error('Failed to connect to RabbitMQ after all attempts');
  }

  async processEvent(event: Event): Promise<void> {
    this.logger.log(
      `Processing event id=${event.id} type=${event.type} source=${event.source || 'unknown'}`,
    );

    const notification = this.buildNotification(event);

    await this.publishNotification(notification);

    this.logger.log(
      `Event processed successfully id=${event.id} notificationId=${notification.eventId}`,
    );
  }

  private buildNotification(event: Event): Notification {
    return {
      eventId: event.id,
      eventType: event.type,
      message: this.formatMessage(event),
      processedAt: new Date().toISOString(),
      originalPayload: event.payload,
    };
  }

  private formatMessage(event: Event): string {
    const source = event.source ? ` from ${event.source}` : '';
    return `Event [${event.type}]${source} received at ${event.timestamp}. Payload: ${JSON.stringify(event.payload)}`;
  }

  private async publishNotification(notification: Notification): Promise<void> {
    this.logger.log(`Publishing notification for eventId=${notification.eventId}`);

    await firstValueFrom(
      this.notificationsClient.emit('notifications', notification).pipe(
        timeout(10000),
        retry({ count: 3, delay: 1000 }),
      ),
    );

    this.logger.log(
      `Notification published for eventId=${notification.eventId}`,
    );
  }
}
