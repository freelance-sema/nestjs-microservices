# NestJS Microservices — RabbitMQ + Telegram

Микросервисная архитектура: Producer -> RabbitMQ -> Consumer -> RabbitMQ -> Telegram Notifier -> Telegram Bot API.

## Архитектура

```
POST /events
     |
  Producer (port 3000)
     | publishes to queue: events
     v
  RabbitMQ
     | consumed by
     v
  Consumer
     | publishes to queue: notifications
     v
  RabbitMQ
     | consumed by
     v
  Telegram Notifier
     | HTTP POST via axios
     v
  Telegram Bot API
```

## Сервисы

| Сервис | Порт | Описание |
|---|---|---|
| RabbitMQ | 5672 / 15672 | Message broker + Management UI |
| Producer | 3000 | HTTP REST API, Swagger на /api |
| Consumer | — | Микросервис, обрабатывает события |
| Telegram Notifier | — | Микросервис, отправляет в Telegram |

## Быстрый старт

### 1. Переменные окружения

```bash
cp .env.example .env
```

Заполни `.env`:
```
TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrSTUvwxYZ
TELEGRAM_CHAT_ID=-1001234567890
```

Как получить значения:
- `TELEGRAM_BOT_TOKEN` — создай бота через [@BotFather](https://t.me/BotFather), команда `/newbot`
- `TELEGRAM_CHAT_ID` — добавь [@userinfobot](https://t.me/userinfobot) в чат, он пришлёт ID

### 2. Запуск через Docker Compose

```bash
docker-compose up --build
```

Или в фоне:
```bash
docker-compose up --build -d
```

### 3. Проверка работы

Swagger UI: http://localhost:3000/api

Отправить тестовое событие:
```bash
curl -X POST http://localhost:3000/events \
  -H "Content-Type: application/json" \
  -d '{
    "type": "user.registered",
    "payload": { "userId": "123", "email": "user@example.com" },
    "source": "auth-service"
  }'
```

Ответ:
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "published",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

RabbitMQ Management: http://localhost:15672 (guest/guest)

### 4. Остановка

```bash
docker-compose down
# Удалить тома (очистить RabbitMQ):
docker-compose down -v
```

## Локальная разработка

### Предварительные требования
- Node.js 20+
- Docker (для RabbitMQ)

### Запуск RabbitMQ локально

```bash
docker run -d --name rabbitmq \
  -p 5672:5672 -p 15672:15672 \
  rabbitmq:3.13-management-alpine
```

### Установка зависимостей и запуск

```bash
# Producer
cd producer && npm install && npm run start:dev

# Consumer (в другом терминале)
cd consumer && npm install && npm run start:dev

# Telegram Notifier (в третьем терминале)
cd telegram-notifier && \
  TELEGRAM_BOT_TOKEN=<token> TELEGRAM_CHAT_ID=<chat_id> \
  npm install && npm run start:dev
```

## Тесты

```bash
# Запуск тестов в каждом сервисе
cd producer && npm test
cd consumer && npm test
cd telegram-notifier && npm test

# С coverage
npm run test:cov
```

## API Reference

### POST /events

Публикует событие в очередь `events`.

**Body:**
```json
{
  "type": "string",        // обязательно — тип события
  "payload": { ... },      // обязательно — данные события (объект)
  "source": "string"       // опционально — источник события
}
```

**Response 202:**
```json
{
  "id": "uuid-v4",         // UUID для идемпотентности
  "status": "published",
  "timestamp": "ISO-8601"
}
```

## Детали реализации

### Producer
- UUID v4 для каждого события (идемпотентность)
- Retry при публикации: 3 попытки с задержкой 1с
- Retry подключения к RabbitMQ: 5 попыток с экспоненциальной задержкой
- Swagger документация на `/api`
- Валидация через `class-validator`

### Consumer
- `noAck: false` — ручное подтверждение
- ACK при успешной обработке
- NACK с requeue при первой ошибке
- NACK без requeue при повторной доставке (dead letter)
- `prefetchCount: 1` — обработка по одному сообщению

### Telegram Notifier
- Прямые HTTP запросы к Telegram Bot API через axios (без сторонних Telegram-библиотек)
- Сообщения в HTML-разметке
- Та же стратегия ack/nack что и в Consumer
- Конфигурация через `TELEGRAM_BOT_TOKEN` и `TELEGRAM_CHAT_ID`
