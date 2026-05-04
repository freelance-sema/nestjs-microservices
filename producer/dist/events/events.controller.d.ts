import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { EventPublishResult } from './interfaces/event.interface';
export declare class EventsController {
    private readonly eventsService;
    private readonly logger;
    constructor(eventsService: EventsService);
    publishEvent(createEventDto: CreateEventDto): Promise<EventPublishResult>;
}
