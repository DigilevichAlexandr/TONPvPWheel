# TON PvP Wheel — API Reference

Base URL: `http://localhost:3001/api/v1`

## Auth

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/telegram` | — | `{ initData, refCode? }` → JWT |

## Wheel

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/wheel/current` | — | Текущий раунд, сектора, hash |
| GET | `/wheel/history` | — | История игр |
| POST | `/wheel/bet` | JWT | `{ amount, currency }` |

WebSocket: `ws://host/wheel` — события `round:update`, `round:spin`

## Provably Fair

| Method | Path | Description |
|--------|------|-------------|
| POST | `/provably-fair/verify` | Проверка seed/hash/nonce |

## Users & Balance

| Method | Path | Auth |
|--------|------|------|
| GET | `/users/me` | JWT |
| PATCH | `/users/client-seed` | JWT |
| GET | `/balance` | JWT |
| GET | `/balance/history` | JWT |

## Payments

| Method | Path | Auth |
|--------|------|------|
| GET | `/payments/ton/deposit-info` | JWT |
| POST | `/payments/ton/confirm` | JWT |
| POST | `/payments/ton/withdraw` | JWT |
| POST | `/payments/stars/invoice` | JWT |
| POST | `/payments/stars/webhook` | Bot |
| POST | `/payments/gifts/webhook` | Bot |

## Shop, Referrals, Tournaments, Giveaways

| Method | Path |
|--------|------|
| GET | `/shop/items` |
| POST | `/shop/purchase/:itemId` |
| GET | `/shop/inventory` |
| GET | `/referrals/stats` |
| GET | `/referrals/link` |
| GET | `/tournaments/active` |
| GET | `/tournaments/:id/leaderboard` |
| GET | `/giveaways/active` |

## Admin (role: admin | moderator)

| Method | Path |
|--------|------|
| GET | `/admin/users` |
| PATCH | `/admin/users/:id/ban` |
| GET | `/admin/withdrawals/pending` |
| PATCH | `/admin/withdrawals/:id` |
| GET/POST | `/admin/settings` |
| POST | `/admin/giveaways` |
| POST | `/admin/tournaments` |
| GET | `/admin/audit-logs` |

## Game modes (future)

| Method | Path |
|--------|------|
| GET | `/game-modes` |
