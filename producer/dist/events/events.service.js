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
const uuid_1 = require("uuid");
const rxjs_1 = require("rxjs");
let EventsService = EventsService_1 = class EventsService {
    constructor(client) {
        this.client = client;
        this.logger = new common_1.Logger(EventsService_1.name);
    }
    async onModuleInit() {
        await this.connectWithRetry();
    }
    async connectWithRetry(attempts = 5) {
        for (let attempt = 1; attempt <= attempts; attempt++) {
            try {
                await this.client.connect();
                this.logger.log('Connected to RabbitMQ');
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
    async publishEvent(dto) {
        const event = {
            id: (0, uuid_1.v4)(),
            type: dto.type,
            payload: dto.payload,
            source: dto.source,
            timestamp: new Date().toISOString(),
        };
        this.logger.log(`Publishing event id=${event.id} type=${event.type}`);
        try {
            await (0, rxjs_1.firstValueFrom)(this.client.emit('events', event).pipe((0, rxjs_1.timeout)(10000), (0, rxjs_1.retry)({ count: 3, delay: 1000 })));
            this.logger.log(`Event published successfully id=${event.id}`);
            return {
                id: event.id,
                status: 'published',
                timestamp: event.timestamp,
            };
        }
        catch (error) {
            this.logger.error(`Failed to publish event id=${event.id}: ${error.message}`, error.stack);
            throw error;
        }
    }
};
exports.EventsService = EventsService;
exports.EventsService = EventsService = EventsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)('EVENTS_SERVICE')),
    __metadata("design:paramtypes", [microservices_1.ClientProxy])
], EventsService);
//# sourceMappingURL=events.service.js.map