# TON PvP Wheel

Telegram Mini App — PvP-колесо с ставками в TON / Stars / Gifts, Provably Fair, рефералами, турнирами и админкой.

**Репозиторий:** https://github.com/DigilevichAlexandr/TONPvPWheel

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/DigilevichAlexandr/TONPvPWheel)

## Стек

| Слой | Технологии |
|------|------------|
| Frontend | Next.js 14, React, TypeScript, Telegram WebApp SDK, TON Connect |
| Backend | NestJS, PostgreSQL, Redis, Socket.IO |
| Shared | `@tonpvp/shared` — Provably Fair, типы, game modes |

## Структура

```
TONPvPWheel/
├── apps/
│   ├── api/          # NestJS REST + WebSocket
│   └── web/          # Next.js Mini App
├── packages/
│   └── shared/       # Общая логика
├── docker-compose.yml
└── docs/API.md
```

## Быстрый старт

### 1. Инфраструктура

```bash
docker compose up -d
cp .env.example .env
```

Заполните в `.env`:

- `TELEGRAM_BOT_TOKEN` — токен [@BotFather](https://t.me/BotFather)
- `JWT_SECRET` — случайная строка
- `TON_RECEIVER_WALLET` — адрес для депозитов

### 2. Установка и миграции

```bash
npm install
npm run build -w @tonpvp/shared
cd apps/api && npx typeorm-ts-node-commonjs migration:run -d src/data-source.ts
```

В development TypeORM может синхронизировать схему (`NODE_ENV=development`).

### 3. Запуск

```bash
npm run dev
```

- Web: http://localhost:3000  
- API: http://localhost:3001/api/v1/health  

### 4. Telegram Bot

1. Создайте бота в BotFather.  
2. Menu Button → Web App URL: `https://your-domain.com`  
3. Рефералы: `https://t.me/YourBot?start=REF_CODE`

## Provably Fair

1. **До раунда** — клиент получает `serverSeedHash` (SHA256).  
2. **После раунда** — раскрываются `serverSeed`, `clientSeed`, `nonce`, `roll`.  
3. Проверка: `roll = HMAC-SHA256(serverSeed, clientSeed:nonce)` → индекс победителя по долям банка.

```typescript
import { verifyProvablyFair } from '@tonpvp/shared';

verifyProvablyFair({
  serverSeed, serverSeedHash, clientSeed, nonce, expectedRoll,
});
```

## Механика раунда

1. Статус `betting` — игроки ставят (шанс = ставка / банк).  
2. По таймеру — `locked` → расчёт roll → `spinning` → выплата победителю (минус комиссия платформы).  
3. Рефералы: 5% от комиссии — L1, 2% — L2 (пригласитель пригласившего).

## TON Connect

Manifest: `apps/web/public/tonconnect-manifest.json`  
Поддерживаются Tonkeeper, MyTonWallet, Telegram Wallet, Tonhub через `@tonconnect/ui-react`.

## Stars & Gifts

Webhook-заглушки в `TelegramPaymentsService` — подключите Bot API:

- `createInvoiceLink` / `answerPreCheckoutQuery` / `successful_payment` для Stars  
- Gifts API — webhook `POST /payments/gifts/webhook`

## Админ

```sql
UPDATE users SET role = 'admin' WHERE telegram_id = YOUR_TELEGRAM_ID;
```

## Дополнительные режимы

Архитектура заложена в `GameMode` enum (`packages/shared`) и `GET /game-modes`. Реализован только `wheel`; остальные — `enabled: false`.

## Production

```bash
npm run build
npm run start:api
npm run start:web
```

Рекомендуется: HTTPS, reverse proxy (nginx), `synchronize: false`, миграции через CI, Redis для rate limit, мониторинг audit_logs.

## Лицензия

MIT
