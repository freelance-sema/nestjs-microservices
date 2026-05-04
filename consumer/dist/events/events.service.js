"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var EventsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventsService = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
let EventsService = EventsService_1 = class EventsService {
    constructor(notificationsClient) {
        this.notificationsClient = notificationsClient;
        this.logger = new common_1.Logger(EventsService_1.name);
    }
    async onModuleInit() {
        await this.connectWithRetry();
    }
    async connectWithRetry(attempts = 5) {
        for (let attempt = 1; attempt <= attempts; attempt++) {
            try {
                await this.notificationsClient.connect();
                this.logger.log('Connected to RabbitMQ notifications queue');
                return;
            }
            catch (error) {
                this.logger.warn(`RabbitMQ connection attempt ${attempt}/${attempts} failed: ${error.message}`);
                if (attempt < attempts) {
                    await new Promise((resolve) => setTimeout(resolve, 3000 * attempt));
                }
            }
        }
        this.logger.error('Failed to connect to RabbitMQ after all attempts');
    }
    async processEvent(event) {
        this.logger.log(`Processing event id=${event.id} type=${event.type} source=${event.source || 'unknown'}`);
        const notification = this.buildNotification(event);
        await this.publishNotification(notification);
        this.logger.log(`Event processed successfully id=${event.id} notificationId=${notification.eventId}`);
    }
    buildNotification(event) {
        return {
            eventId: event.id,
            eventType: event.type,
            message: this.formatMessage(event),
            processedAt: new Date().toISOString(),
            originalPayload: event.payload,
        };
    }
    formatMessage(event) {
        const source = event.source ? ` from ${event.source}` : '';
        return `Event [${event.type}]${source} received at ${event.timestamp}. Payload: ${JSON.stringify(event.payload)}`;
    }
    async publishNotification(notification) {
        this.logger.log(`Publishing notification for eventId=${notification.eventId}`);
        await (0, rxjs_1.firstValueFrom)(this.notificationsClient.emit('notifications', notification).pipe((0, rxjs_1.timeout)(10000), (0, rxjs_1.retry)({ count: 3, delay: 1000 })));
        this.logger.log(`Notification published for eventId=${notification.eventId}`);
    }
};
exports.EventsService = EventsService;
exports.EventsService = EventsService = EventsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)('NOTIFICATIONS_SERVICE')),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], EventsService);
//# sourceMappingURL=events.service.js.map