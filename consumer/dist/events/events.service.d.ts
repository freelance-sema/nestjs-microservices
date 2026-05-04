import { OnModuleInit } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Event } from './interfaces/event.interface';
export declare class EventsService implements OnModuleInit {
    private readonly notificationsClient;
    private readonly logger;
    constructor(notificationsClient: ClientProxy);
    onModuleInit(): Promise<void>;
    private connectWithRetry;
    processEvent(event: Event): Promise<void>;
    private buildNotification;
    private formatMessage;
    private publishNotification;
}
