import { Injectable, Inject, Logger, OnModuleInit } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { v4 as uuidv4 } from 'uuid';
import { firstValueFrom, timeout, retry } from 'rxjs';
import { CreateEventDto } from './dto/create-event.dto';
import { Event, EventPublishResult } from './interfaces/event.interface';

@Injectable()
export class EventsService implements OnModuleInit {
  private readonly logger = new Logger(EventsService.name);

  constructor(
    @Inject('EVENTS_SERVICE') private readonly client: ClientProxy,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.connectWithRetry();
  }

  private async connectWithRetry(attempts = 5): Promise<void> {
    for (let attempt = 1; attempt <= attempts; attempt++) {
      try {
        await this.client.connect();
        this.logger.log('Connected to RabbitMQ');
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

  async publishEvent(dto: CreateEventDto): Promise<EventPublishResult> {
    const event: Event = {
      id: uuidv4(),
      type: dto.type,
      payload: dto.payload,
      source: dto.source,
      timestamp: new Date().toISOString(),
    };

    this.logger.log(`Publishing event id=${event.id} type=${event.type}`);

    try {
      await firstValueFrom(
        this.client.emit('events', event).pipe(
          timeout(10000),
          retry({ count: 3, delay: 1000 }),
        ),
      );

      this.logger.log(`Event published successfully id=${event.id}`);

      return {
        id: event.id,
        status: 'published',
        timestamp: event.timestamp,
      };
    } catch (error) {
      this.logger.error(
        `Failed to publish event id=${event.id}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }
}
