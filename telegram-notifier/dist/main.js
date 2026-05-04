"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const microservices_1 = require("@nestjs/microservices");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672';
    const app = await core_1.NestFactory.createMicroservice(app_module_1.AppModule, {
        transport: microservices_1.Transport.RMQ,
        options: {
            urls: [RABBITMQ_URL],
            queue: 'notifications',
            queueOptions: {
                durable: true,
            },
            noAck: false,
            prefetchCount: 1,
            socketOptions: {
                reconnectTimeInSeconds: 5,
            },
        },
    });
    await app.listen();
    console.log('Telegram Notifier microservice is listening on notifications queue');
}
bootstrap();
//# sourceMappingURL=main.js.map