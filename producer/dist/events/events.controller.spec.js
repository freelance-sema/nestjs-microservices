"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const events_controller_1 = require("./events.controller");
const events_service_1 = require("./events.service");
describe('EventsController', () => {
    let controller;
    let eventsService;
    const mockEventsService = {
        publishEvent: jest.fn(),
        onModuleInit: jest.fn(),
    };
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            controllers: [events_controller_1.EventsController],
            providers: [
                {
                    provide: events_service_1.EventsService,
                    useValue: mockEventsService,
                },
            ],
        }).compile();
        controller = module.get(events_controller_1.EventsController);
        eventsService = module.get(events_service_1.EventsService);
    });
    afterEach(() => {
        jest.clearAllMocks();
    });
    describe('publishEvent', () => {
        it('should publish event and return result', async () => {
            const dto = {
                type: 'user.registered',
                payload: { userId: '123', email: 'test@example.com' },
                source: 'auth-service',
            };
            const expectedResult = {
                id: '550e8400-e29b-41d4-a716-446655440000',
                status: 'published',
                timestamp: '2024-01-01T00:00:00.000Z',
            };
            mockEventsService.publishEvent.mockResolvedValue(expectedResult);
            const result = await controller.publishEvent(dto);
            expect(result).toEqual(expectedResult);
            expect(eventsService.publishEvent).toHaveBeenCalledWith(dto);
            expect(eventsService.publishEvent).toHaveBeenCalledTimes(1);
        });
        it('should propagate service errors', async () => {
            const dto = {
                type: 'user.registered',
                payload: { userId: '123' },
            };
            mockEventsService.publishEvent.mockRejectedValue(new Error('RabbitMQ connection failed'));
            await expect(controller.publishEvent(dto)).rejects.toThrow('RabbitMQ connection failed');
        });
        it('should handle event without optional source field', async () => {
            const dto = {
                type: 'order.created',
                payload: { orderId: 'abc' },
            };
            const expectedResult = {
                id: '123e4567-e89b-12d3-a456-426614174000',
                status: 'published',
                timestamp: '2024-01-01T00:00:00.000Z',
            };
            mockEventsService.publishEvent.mockResolvedValue(expectedResult);
            const result = await controller.publishEvent(dto);
            expect(result.status).toBe('published');
            expect(result.id).toBeDefined();
        });
    });
});
//# sourceMappingURL=events.controller.spec.js.map