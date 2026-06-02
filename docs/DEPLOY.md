# Деплой TON PvP Wheel

## 1. GitHub (уже опубликовано)

Репозиторий: https://github.com/DigilevichAlexandr/TONPvPWheel

## 2. Render (рекомендуется, бесплатный tier)

1. Зайдите на [render.com](https://render.com) → **New** → **Blueprint**
2. Подключите репозиторий `TONPvPWheel`
3. Render создаст API, Web и PostgreSQL по `render.yaml`
4. В настройках **tonpvp-api** добавьте:
   - `TELEGRAM_BOT_TOKEN` — токен бота
   - `REDIS_URL` — опционально (Upstash Redis free tier)
5. После деплоя обновите `NEXT_PUBLIC_TON_MANIFEST_URL` в **tonpvp-web** на URL вида `https://tonpvp-web.onrender.com/tonconnect-manifest.json`

## 3. Vercel (только фронтенд)

```bash
npm i -g vercel
vercel login
cd apps/web
vercel --prod
```

Переменные окружения в Vercel:
- `NEXT_PUBLIC_API_URL` — URL API (Render/Railway)
- `NEXT_PUBLIC_TEST_MODE` — `false`
- `NEXT_PUBLIC_TON_MANIFEST_URL` — URL вашего домена + `/tonconnect-manifest.json`

## 4. Docker на VPS

```bash
cp .env.example .env.production
# Заполните JWT_SECRET, TELEGRAM_BOT_TOKEN, POSTGRES_PASSWORD

docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```

Приложение: порт **80** (web), API внутри сети Docker.

## 5. Telegram Bot

1. BotFather → `/newapp` или Menu Button
2. Web App URL: URL фронтенда (Vercel/Render)
3. Обновите `tonconnect-manifest.json` — поле `url` на боевой домен

## Production checklist

- [ ] `TEST_MODE=false`
- [ ] `JWT_SECRET` — случайная строка 32+ символов
- [ ] `USE_SQLITE=false`, PostgreSQL подключён
- [ ] HTTPS на фронте и API
- [ ] `TELEGRAM_BOT_TOKEN` задан
