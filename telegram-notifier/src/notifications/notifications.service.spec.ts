import { Test, TestingModule } from '@nestjs/testing';
import { NotificationsService } from './notifications.service';
import { TelegramService } from './telegram.service';
import { Notification } from './interfaces/notification.interface';

describe('NotificationsService', () => {
  let service: NotificationsService;
  let telegramService: jest.Mocked<TelegramService>;

  const mockTelegramService = {
    sendMessage: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationsService,
        {
          provide: TelegramService,
          useValue: mockTelegramService,
        },
      ],
    }).compile();

    service = module.get<NotificationsService>(NotificationsService);
    telegramService = module.get(TelegramService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  const testNotification: Notification = {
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
      mockTelegramService.sendMessage.mockRejectedValue(
        new Error('Telegram API unavailable'),
      );

      await expect(
        service.processNotification(testNotification),
      ).rejects.toThrow('Telegram API unavailable');
    });
  });
});
