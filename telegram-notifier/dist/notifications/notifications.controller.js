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
var NotificationsController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const notifications_service_1 = require("./notifications.service");
let NotificationsController = NotificationsController_1 = class NotificationsController {
    constructor(notificationsService) {
        this.notificationsService = notificationsService;
        this.logger = new common_1.Logger(NotificationsController_1.name);
    }
    async handleNotification(notification, context) {
        const channel = context.getChannelRef();
        const originalMessage = context.getMessage();
        this.logger.log(`Received notification for eventId=${notification.eventId} type=${notification.eventType}`);
        try {
            await this.notificationsService.processNotification(notification);
            channel.ack(originalMessage);
            this.logger.log(`ACK sent for notification eventId=${notification.eventId}`);
        }
        catch (error) {
            this.logger.error(`Failed to process notification eventId=${notification.eventId}: ${error.message}`, error.stack);
            const requeue = !originalMessage.fields?.redelivered;
            channel.nack(originalMessage, false, requeue);
            if (requeue) {
                this.logger.warn(`NACK with requeue for notification eventId=${notification.eventId}`);
            }
            else {
                this.logger.error(`NACK without requeue (dead letter) for notification eventId=${notification.eventId}`);
            }
        }
    }
};
exports.NotificationsController = NotificationsController;
__decorate([
    (0, microservices_1.MessagePattern)('notifications'),
    __param(0, (0, microservices_1.Payload)()),
    __param(1, (0, microservices_1.Ctx)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, microservices_1.RmqContext]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "handleNotification", null);
exports.NotificationsController = NotificationsController = NotificationsController_1 = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [notifications_service_1.NotificationsService])
], NotificationsController);
//# sourceMappingURL=notifications.controller.js.map