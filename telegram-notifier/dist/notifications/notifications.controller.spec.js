"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const notifications_controller_1 = require("./notifications.controller");
const notifications_service_1 = require("./notifications.service");
describe('NotificationsController', () => {
    let controller;
    let notificationsService;
    const mockChannel = {
        ack: jest.fn(),
        nack: jest.fn(),
    };
    const mockContext = {
        getChannelRef: jest.fn().mockReturnValue(mockChannel),
        getMessage: jest.fn().mockReturnValue({
            fields: { redelivered: false },
        }),
    };
    const mockNotificationsService = {
        processNotification: jest.fn(),
    };
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            controllers: [notifications_controller_1.NotificationsController],
            providers: [
                {
                    provide: notifications_service_1.NotificationsService,
                    useValue: mockNotificationsService,
                },
            ],
        }).compile();
        controller = module.get(notifications_controller_1.NotificationsController);
        notificationsService = module.get(notifications_service_1.NotificationsService);
        jest.clearAllMocks();
        mockContext.getChannelRef.mockReturnValue(mockChannel);
        mockContext.getMessage.mockReturnValue({
            fields: { redelivered: false },
        });
    });
    const testNotification = {
        eventId: '550e8400-e29b-41d4-a716-446655440000',
        eventType: 'user.registered',
        message: 'Event [user.registered] from auth-service received',
        processedAt: '2024-01-01T00:00:00.000Z',
        originalPayload: { userId: '123' },
    };
    describe('handleNotification', () => {
        it('should process notification and ack on success', async () => {
            mockNotificationsService.processNotification.mockResolvedValue(undefined);
            await controller.handleNotification(testNotification, mockContext);
            expect(notificationsService.processNotification).toHaveBeenCalledWith(testNotification);
            expect(mockChannel.ack).toHaveBeenCalled();
            expect(mockChannel.nack).not.toHaveBeenCalled();
        });
        it('should nack with requeue on first failure', async () => {
            mockNotificationsService.processNotification.mockRejectedValue(new Error('Telegram API error'));
            mockContext.getMessage.mockReturnValue({
                fields: { redelivered: false },
            });
            await controller.handleNotification(testNotification, mockContext);
            expect(mockChannel.nack).toHaveBeenCalledWith(expect.anything(), false, true);
            expect(mockChannel.ack).not.toHaveBeenCalled();
        });
        it('should nack without requeue on redelivered message', async () => {
            mockNotificationsService.processNotification.mockRejectedValue(new Error('Telegram API error'));
            mockContext.getMessage.mockReturnValue({
                fields: { redelivered: true },
            });
            await controller.handleNotification(testNotification, mockContext);
            expect(mockChannel.nack).toHaveBeenCalledWith(expect.anything(), false, false);
        });
    });
});
//# sourceMappingURL=notifications.controller.spec.js.map