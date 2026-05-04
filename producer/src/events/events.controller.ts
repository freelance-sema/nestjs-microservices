import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
} from '@nestjs/swagger';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { EventPublishResult } from './interfaces/event.interface';

@ApiTags('events')
@Controller('events')
export class EventsController {
  private readonly logger = new Logger(EventsController.name);

  constructor(private readonly eventsService: EventsService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({
    summary: 'Publish event',
    description: 'Publishes an event to the RabbitMQ events queue with UUID for idempotency',
  })
  @ApiBody({ type: CreateEventDto })
  @ApiResponse({
    status: 202,
    description: 'Event accepted and published to queue',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', example: '550e8400-e29b-41d4-a716-446655440000' },
        status: { type: 'string', example: 'published' },
        timestamp: { type: 'string', example: '2024-01-01T00:00:00.000Z' },
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async publishEvent(@Body() createEventDto: CreateEventDto): Promise<EventPublishResult> {
    this.logger.log(`Received event request type=${createEventDto.type}`);
    return this.eventsService.publishEvent(createEventDto);
  }
}
