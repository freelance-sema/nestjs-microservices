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
var EventsController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventsController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const events_service_1 = require("./events.service");
let EventsController = EventsController_1 = class EventsController {
    constructor(eventsService) {
        this.eventsService = eventsService;
        this.logger = new common_1.Logger(EventsController_1.name);
    }
    async handleEvent(event, context) {
        const channel = context.getChannelRef();
        const originalMessage = context.getMessage();
        this.logger.log(`Received event id=${event.id} type=${event.type}`);
        try {
            await this.eventsService.processEvent(event);
            channel.ack(originalMessage);
            this.logger.log(`ACK sent for event id=${event.id}`);
        }
        catch (error) {
            this.logger.error(`Failed to process event id=${event.id}: ${error.message}`, error.stack);
            const requeue = !originalMessage.fields?.redelivered;
            channel.nack(originalMessage, false, requeue);
            if (requeue) {
                this.logger.warn(`NACK with requeue for event id=${event.id}`);
            }
            else {
                this.logger.error(`NACK without requeue (dead letter) for event id=${event.id}`);
            }
        }
    }
};
exports.EventsController = EventsController;
__decorate([
    (0, microservices_1.MessagePattern)('events'),
    __param(0, (0, microservices_1.Payload)()),
    __param(1, (0, microservices_1.Ctx)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, microservices_1.RmqContext]),
    __metadata("design:returntype", Promise)
], EventsController.prototype, "handleEvent", null);
exports.EventsController = EventsController = EventsController_1 = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [events_service_1.EventsService])
], EventsController);
//# sourceMappingURL=events.controller.js.map