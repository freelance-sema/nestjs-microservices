"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const events_controller_1 = require("./events.controller");
const events_service_1 = require("./events.service");
describe('EventsController', () => {
    let controller;
    let eventsService;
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
    const mockEventsService = {
        processEvent: jest.fn(),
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
        jest.clearAllMocks();
        mockContext.getChannelRef.mockReturnValue(mockChannel);
        mockContext.getMessage.mockReturnValue({
            fields: { redelivered: false },
        });
    });
    const testEvent = {
        id: '550e8400-e29b-41d4-a716-446655440000',
        type: 'user.registered',
        payload: { userId: '123' },
        timestamp: '2024-01-01T00:00:00.000Z',
    };
    describe('handleEvent', () => {
        it('should process event and ack on success', async () => {
            mockEventsService.processEvent.mockResolvedValue(undefined);
            await controller.handleEvent(testEvent, mockContext);
            expect(eventsService.processEvent).toHaveBeenCalledWith(testEvent);
            expect(mockChannel.ack).toHaveBeenCalledWith(expect.objectContaining({ fields: { redelivered: false } }));
            expect(mockChannel.nack).not.toHaveBeenCalled();
        });
        it('should nack with requeue on first failure', async () => {
            mockEventsService.processEvent.mockRejectedValue(new Error('Processing failed'));
            mockContext.getMessage.mockReturnValue({
                fields: { redelivered: false },
            });
            await controller.handleEvent(testEvent, mockContext);
            expect(mockChannel.nack).toHaveBeenCalledWith(expect.anything(), false, true);
            expect(mockChannel.ack).not.toHaveBeenCalled();
        });
        it('should nack without requeue on redelivered message', async () => {
            mockEventsService.processEvent.mockRejectedValue(new Error('Processing failed again'));
            mockContext.getMessage.mockReturnValue({
                fields: { redelivered: true },
            });
            await controller.handleEvent(testEvent, mockContext);
            expect(mockChannel.nack).toHaveBeenCalledWith(expect.anything(), false, false);
            expect(mockChannel.ack).not.toHaveBeenCalled();
        });
    });
});
//# sourceMappingURL=events.controller.spec.js.map