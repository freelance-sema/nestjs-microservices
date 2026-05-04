import { Test, TestingModule } from '@nestjs/testing';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { Event } from './interfaces/event.interface';

describe('EventsController', () => {
  let controller: EventsController;
  let eventsService: jest.Mocked<EventsService>;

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
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EventsController],
      providers: [
        {
          provide: EventsService,
          useValue: mockEventsService,
        },
      ],
    }).compile();

    controller = module.get<EventsController>(EventsController);
    eventsService = module.get(EventsService);

    jest.clearAllMocks();
    mockContext.getChannelRef.mockReturnValue(mockChannel);
    mockContext.getMessage.mockReturnValue({
      fields: { redelivered: false },
    });
  });

  const testEvent: Event = {
    id: '550e8400-e29b-41d4-a716-446655440000',
    type: 'user.registered',
    payload: { userId: '123' },
    timestamp: '2024-01-01T00:00:00.000Z',
  };

  describe('handleEvent', () => {
    it('should process event and ack on success', async () => {
      mockEventsService.processEvent.mockResolvedValue(undefined);

      await controller.handleEvent(testEvent, mockContext as any);

      expect(eventsService.processEvent).toHaveBeenCalledWith(testEvent);
      expect(mockChannel.ack).toHaveBeenCalledWith(
        expect.objectContaining({ fields: { redelivered: false } }),
      );
      expect(mockChannel.nack).not.toHaveBeenCalled();
    });

    it('should nack with requeue on first failure', async () => {
      mockEventsService.processEvent.mockRejectedValue(
        new Error('Processing failed'),
      );

      mockContext.getMessage.mockReturnValue({
        fields: { redelivered: false },
      });

      await controller.handleEvent(testEvent, mockContext as any);

      expect(mockChannel.nack).toHaveBeenCalledWith(
        expect.anything(),
        false,
        true,
      );
      expect(mockChannel.ack).not.toHaveBeenCalled();
    });

    it('should nack without requeue on redelivered message', async () => {
      mockEventsService.processEvent.mockRejectedValue(
        new Error('Processing failed again'),
      );

      mockContext.getMessage.mockReturnValue({
        fields: { redelivered: true },
      });

      await controller.handleEvent(testEvent, mockContext as any);

      expect(mockChannel.nack).toHaveBeenCalledWith(
        expect.anything(),
        false,
        false,
      );
      expect(mockChannel.ack).not.toHaveBeenCalled();
    });
  });
});
