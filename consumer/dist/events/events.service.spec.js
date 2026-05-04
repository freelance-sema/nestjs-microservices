"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const events_service_1 = require("./events.service");
const rxjs_1 = require("rxjs");
describe('EventsService', () => {
    let service;
    const mockNotificationsClient = {
        connect: jest.fn().mockResolvedValue(undefined),
        emit: jest.fn(),
        close: jest.fn(),
    };
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                events_service_1.EventsService,
                {
                    provide: 'NOTIFICATIONS_SERVICE',
                    useValue: mockNotificationsClient,
                },
            ],
        }).compile();
        service = module.get(events_service_1.EventsService);
    });
    afterEach(() => {
        jest.clearAllMocks();
    });
    const testEvent = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        type: 'user.registered',
        payload: { userId: '123', email: 'test@example.com' },
        source: 'auth-service',
        timestamp: '2024-01-01T00:00:00.000Z',
    };
    describe('onModuleInit', () => {
        it('should connect to RabbitMQ', async () => {
            mockNotificationsClient.connect.mockResolvedValue(undefined);
            await service.onModuleInit();
            expect(mockNotificationsClient.connect).toHaveBeenCalled();
        });
    });
    describe('processEvent', () => {
        it('should process event and emit notification', async () => {
            mockNotificationsClient.emit.mockReturnValue((0, rxjs_1.of)(null));
            await service.processEvent(testEvent);
            expect(mockNotificationsClient.emit).toHaveBeenCalledWith('notifications', expect.objectContaining({
                eventId: testEvent.id,
                eventType: testEvent.type,
                message: expect.stringContaining(testEvent.type),
                processedAt: expect.any(String),
                originalPayload: testEvent.payload,
            }));
        });
        it('should include source in notification message when present', async () => {
            mockNotificationsClient.emit.mockReturnValue((0, rxjs_1.of)(null));
            await service.processEvent(testEvent);
            const emittedNotification = mockNotificationsClient.emit.mock.calls[0][1];
            expect(emittedNotification.message).toContain('auth-service');
        });
        it('should handle event without source', async () => {
            mockNotificationsClient.emit.mockReturnValue((0, rxjs_1.of)(null));
            const eventWithoutSource = {
                ...testEvent,
                source: undefined,
            };
            await service.processEvent(eventWithoutSource);
            expect(mockNotificationsClient.emit).toHaveBeenCalled();
        });
        it('should throw error when notification publish fails', async () => {
            mockNotificationsClient.emit.mockReturnValue((0, rxjs_1.throwError)(() => new Error('Publish failed')));
            await expect(service.processEvent(testEvent)).rejects.toThrow();
        });
        it('should set processedAt timestamp', async () => {
            mockNotificationsClient.emit.mockReturnValue((0, rxjs_1.of)(null));
            const before = new Date().toISOString();
            await service.processEvent(testEvent);
            const after = new Date().toISOString();
            const emittedNotification = mockNotificationsClient.emit.mock.calls[0][1];
            expect(emittedNotification.processedAt >= before).toBe(true);
            expect(emittedNotification.processedAt <= after).toBe(true);
        });
    });
});
//# sourceMappingURL=events.service.spec.js.map