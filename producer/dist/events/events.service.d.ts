import { OnModuleInit } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { CreateEventDto } from './dto/create-event.dto';
import { EventPublishResult } from './interfaces/event.interface';
export declare class EventsService implements OnModuleInit {
    private readonly client;
    private readonly logger;
    constructor(client: ClientProxy);
    onModuleInit(): Promise<void>;
    private connectWithRetry;
    publishEvent(dto: CreateEventDto): Promise<EventPublishResult>;
}
