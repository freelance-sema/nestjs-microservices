import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import {
  TelegramSendMessageRequest,
  TelegramSendMessageResponse,
} from './interfaces/notification.interface';

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);
  private readonly httpClient: AxiosInstance;
  private readonly botToken: string;
  private readonly chatId: string;

  constructor() {
    this.botToken = process.env.TELEGRAM_BOT_TOKEN;
    this.chatId = process.env.TELEGRAM_CHAT_ID;

    if (!this.botToken) {
      throw new Error('TELEGRAM_BOT_TOKEN environment variable is required');
    }
    if (!this.chatId) {
      throw new Error('TELEGRAM_CHAT_ID environment variable is required');
    }

    this.httpClient = axios.create({
      baseURL: `https://api.telegram.org/bot${this.botToken}`,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async sendMessage(text: string): Promise<TelegramSendMessageResponse> {
    const body: TelegramSendMessageRequest = {
      chat_id: this.chatId,
      text,
      parse_mode: 'HTML',
    };

    this.logger.log(`Sending message to Telegram chat_id=${this.chatId}`);

    try {
      const response = await this.httpClient.post<TelegramSendMessageResponse>(
        '/sendMessage',
        body,
      );

      if (!response.data.ok) {
        throw new Error(
          `Telegram API error: ${response.data.description} (code: ${response.data.error_code})`,
        );
      }

      this.logger.log(
        `Message sent successfully, message_id=${response.data.result?.message_id}`,
      );

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const telegramError = error.response?.data as TelegramSendMessageResponse;
        this.logger.error(
          `Telegram API HTTP error ${error.response?.status}: ${telegramError?.description || error.message}`,
        );
        throw new Error(
          `Telegram API request failed: ${telegramError?.description || error.message}`,
        );
      }
      this.logger.error(`Failed to send Telegram message: ${error.message}`);
      throw error;
    }
  }
}
