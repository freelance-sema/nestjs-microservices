import { Controller, Logger } from '@nestjs/common';
import {
  Ctx,
  MessagePattern,
  Payload,
  RmqContext,
} from '@nestjs/microservices';
import { EventsService } from './events.service';
import { Event } from './interfaces/event.interface';

@Controller()
export class EventsController {
  private readonly logger = new Logger(EventsController.name);

  constructor(private readonly eventsService: EventsService) {}

  @MessagePattern('events')
  async handleEvent(
    @Payload() event: Event,
    @Ctx() context: RmqContext,
  ): Promise<void> {
    const channel = context.getChannelRef();
    const originalMessage = context.getMessage();

    this.logger.log(`Received event id=${event.id} type=${event.type}`);

    try {
      await this.eventsService.processEvent(event);

      channel.ack(originalMessage);
      this.logger.log(`ACK sent for event id=${event.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to process event id=${event.id}: ${error.message}`,
        error.stack,
      );

      const requeue = !originalMessage.fields?.redelivered;

      channel.nack(originalMessage, false, requeue);

      if (requeue) {
        this.logger.warn(`NACK with requeue for event id=${event.id}`);
      } else {
        this.logger.error(
          `NACK without requeue (dead letter) for event id=${event.id}`,
        );
      }
    }
  }
}
