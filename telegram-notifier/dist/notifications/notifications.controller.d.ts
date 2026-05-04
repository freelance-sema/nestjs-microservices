import { RmqContext } from '@nestjs/microservices';
import { NotificationsService } from './notifications.service';
import { Notification } from './interfaces/notification.interface';
export declare class NotificationsController {
    private readonly notificationsService;
    private readonly logger;
    constructor(notificationsService: NotificationsService);
    handleNotification(notification: Notification, context: RmqContext): Promise<void>;
}
