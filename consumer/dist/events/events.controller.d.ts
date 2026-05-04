import { RmqContext } from '@nestjs/microservices';
import { EventsService } from './events.service';
import { Event } from './interfaces/event.interface';
export declare class EventsController {
    private readonly eventsService;
    private readonly logger;
    constructor(eventsService: EventsService);
    handleEvent(event: Event, context: RmqContext): Promise<void>;
}
