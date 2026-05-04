"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const notifications_service_1 = require("./notifications.service");
const telegram_service_1 = require("./telegram.service");
describe('NotificationsService', () => {
    let service;
    let telegramService;
    const mockTelegramService = {
        sendMessage: jest.fn(),
    };
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                notifications_service_1.NotificationsService,
                {
                    provide: telegram_service_1.TelegramService,
                    useValue: mockTelegramService,
                },
            ],
        }).compile();
        service = module.get(notifications_service_1.NotificationsService);
        telegramService = module.get(telegram_service_1.TelegramService);
    });
    afterEach(() => {
        jest.clearAllMocks();
    });
    const testNotification = {
        eventId: '550e8400-e29b-41d4-a716-446655440000',
        eventType: 'user.registered',
        message: 'Event [user.registered] from auth-service received at 2024-01-01T00:00:00.000Z',
        processedAt: '2024-01-01T00:00:00.000Z',
        originalPayload: { userId: '123', email: 'test@example.com' },
    };
    describe('processNotification', () => {
        it('should format and send telegram message', async () => {
            mockTelegramService.sendMessage.mockResolvedValue({ ok: true });
            await service.processNotification(testNotification);
            expect(telegramService.sendMessage).toHaveBeenCalledTimes(1);
            const messageArg = mockTelegramService.sendMessage.mock.calls[0][0];
            expect(messageArg).toContain(testNotification.eventId);
            expect(messageArg).toContain(testNotification.eventType);
            expect(messageArg).toContain(testNotification.processedAt);
        });
        it('should include payload in message', async () => {
            mockTelegramService.sendMessage.mockResolvedValue({ ok: true });
            await service.processNotification(testNotification);
            const messageArg = mockTelegramService.sendMessage.mock.calls[0][0];
            expect(messageArg).toContain('userId');
            expect(messageArg).toContain('123');
        });
        it('should use HTML formatting tags', async () => {
            mockTelegramService.sendMessage.mockResolvedValue({ ok: true });
            await service.processNotification(testNotification);
            const messageArg = mockTelegramService.sendMessage.mock.calls[0][0];
            expect(messageArg).toContain('<b>');
            expect(messageArg).toContain('<code>');
            expect(messageArg).toContain('<pre>');
        });
        it('should throw error when telegram service fails', async () => {
            mockTelegramService.sendMessage.mockRejectedValue(new Error('Telegram API unavailable'));
            await expect(service.processNotification(testNotification)).rejects.toThrow('Telegram API unavailable');
        });
    });
});
//# sourceMappingURL=notifications.service.spec.js.map