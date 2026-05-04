import { Test, TestingModule } from '@nestjs/testing';
import { EventsService } from './events.service';
import { of, throwError } from 'rxjs';

describe('EventsService', () => {
  let service: EventsService;

  const mockClientProxy = {
    connect: jest.fn().mockResolvedValue(undefined),
    emit: jest.fn(),
    close: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventsService,
        {
          provide: 'EVENTS_SERVICE',
          useValue: mockClientProxy,
        },
      ],
    }).compile();

    service = module.get<EventsService>(EventsService);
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
      mockClientProxy.emit.mockReturnValue(of(null));

      const result = await service.publishEvent({
        type: 'user.registered',
        payload: { userId: '123' },
        source: 'auth-service',
      });

      expect(result.status).toBe('published');
      expect(result.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
      );
      expect(result.timestamp).toBeDefined();
    });

    it('should call emit with correct event structure', async () => {
      mockClientProxy.emit.mockReturnValue(of(null));

      await service.publishEvent({
        type: 'order.created',
        payload: { orderId: 'abc', amount: 100 },
      });

      expect(mockClientProxy.emit).toHaveBeenCalledWith(
        'events',
        expect.objectContaining({
          type: 'order.created',
          payload: { orderId: 'abc', amount: 100 },
          id: expect.any(String),
          timestamp: expect.any(String),
        }),
      );
    });

    it('should throw error when emit fails', async () => {
      mockClientProxy.emit.mockReturnValue(
        throwError(() => new Error('Publish failed')),
      );

      await expect(
        service.publishEvent({
          type: 'test.event',
          payload: {},
        }),
      ).rejects.toThrow();
    });

    it('should generate unique ids for each event', async () => {
      mockClientProxy.emit.mockReturnValue(of(null));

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
