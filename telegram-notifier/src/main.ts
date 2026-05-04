import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';

async function bootstrap() {
  const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672';

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.RMQ,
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
    },
  );

  await app.listen();
  console.log('Telegram Notifier microservice is listening on notifications queue');
}

bootstrap();
