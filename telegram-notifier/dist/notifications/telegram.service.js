"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var TelegramService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelegramService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("axios");
let TelegramService = TelegramService_1 = class TelegramService {
    constructor() {
        this.logger = new common_1.Logger(TelegramService_1.name);
        this.botToken = process.env.TELEGRAM_BOT_TOKEN;
        this.chatId = process.env.TELEGRAM_CHAT_ID;
        if (!this.botToken) {
            throw new Error('TELEGRAM_BOT_TOKEN environment variable is required');
        }
        if (!this.chatId) {
            throw new Error('TELEGRAM_CHAT_ID environment variable is required');
        }
        this.httpClient = axios_1.default.create({
            baseURL: `https://api.telegram.org/bot${this.botToken}`,
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json',
            },
        });
    }
    async sendMessage(text) {
        const body = {
            chat_id: this.chatId,
            text,
            parse_mode: 'HTML',
        };
        this.logger.log(`Sending message to Telegram chat_id=${this.chatId}`);
        try {
            const response = await this.httpClient.post('/sendMessage', body);
            if (!response.data.ok) {
                throw new Error(`Telegram API error: ${response.data.description} (code: ${response.data.error_code})`);
            }
            this.logger.log(`Message sent successfully, message_id=${response.data.result?.message_id}`);
            return response.data;
        }
        catch (error) {
            if (axios_1.default.isAxiosError(error)) {
                const telegramError = error.response?.data;
                this.logger.error(`Telegram API HTTP error ${error.response?.status}: ${telegramError?.description || error.message}`);
                throw new Error(`Telegram API request failed: ${telegramError?.description || error.message}`);
            }
            this.logger.error(`Failed to send Telegram message: ${error.message}`);
            throw error;
        }
    }
};
exports.TelegramService = TelegramService;
exports.TelegramService = TelegramService = TelegramService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], TelegramService);
//# sourceMappingURL=telegram.service.js.map