"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const events_service_1 = require("./events.service");
const rxjs_1 = require("rxjs");
describe('EventsService', () => {
    let service;
    const mockClientProxy = {
        connect: jest.fn().mockResolvedValue(undefined),
        emit: jest.fn(),
        close: jest.fn(),
    };
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                events_service_1.EventsService,
                {
                    provide: 'EVENTS_SERVICE',
                    useValue: mockClientProxy,
                },
            ],
        }).compile();
        service = module.get(events_service_1.EventsService);
    });
    afterEach(() => {
        jest.clearAllMocks();
    });
    describe('onModuleInit', () => {
        it('should connect to RabbitMQ on init', async () => {
            mockClientProxy.connect.mockResolvedValue(undefined);
            await service.onModuleInit();
            expect(mockClientProxy.connect).toHaveBeenCalled();
        });
        it('should retry connection on failure', async () => {
            mockClientProxy.connect
                .mockRejectedValueOnce(new Error('Connection refused'))
                .mockResolvedValueOnce(undefined);
            await service.onModuleInit();
            expect(mockClientProxy.connect).toHaveBeenCalledTimes(2);
        });
    });
    describe('publishEvent', () => {
        it('should publish event and return result with uuid', async () => {
            mockClientProxy.emit.mockReturnValue((0, rxjs_1.of)(null));
            const result = await service.publishEvent({
                type: 'user.registered',
                payload: { userId: '123' },
                source: 'auth-service',
            });
            expect(result.status).toBe('published');
            expect(result.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
            expect(result.timestamp).toBeDefined();
        });
        it('should call emit with correct event structure', async () => {
            mockClientProxy.emit.mockReturnValue((0, rxjs_1.of)(null));
            await service.publishEvent({
                type: 'order.created',
                payload: { orderId: 'abc', amount: 100 },
            });
            expect(mockClientProxy.emit).toHaveBeenCalledWith('events', expect.objectContaining({
                type: 'order.created',
                payload: { orderId: 'abc', amount: 100 },
                id: expect.any(String),
                timestamp: expect.any(String),
            }));
        });
        it('should throw error when emit fails', async () => {
            mockClientProxy.emit.mockReturnValue((0, rxjs_1.throwError)(() => new Error('Publish failed')));
            await expect(service.publishEvent({
                type: 'test.event',
                payload: {},
            })).rejects.toThrow();
        });
        it('should generate unique ids for each event', async () => {
            mockClientProxy.emit.mockReturnValue((0, rxjs_1.of)(null));
            const result1 = await service.publishEvent({
                type: 'event.type',
                payload: { data: 1 },
            });
            const result2 = await service.publishEvent({
                type: 'event.type',
                payload: { data: 2 },
            });
            expect(result1.id).not.toBe(result2.id);
        });
    });
});
//# sourceMappingURL=events.service.spec.js.map