import { createHmac, timingSafeEqual } from 'crypto';

export interface TelegramUser {
  id: number;
  first_name?: string;
  username?: string;
  photo_url?: string;
}

export function validateTelegramInitData(initData: string, botToken: string): TelegramUser | null {
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return null;
  params.delete('hash');

  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');

  const secret = createHmac('sha256', 'WebAppData').update(botToken).digest();
  const calculated = createHmac('sha256', secret).update(dataCheckString).digest('hex');

  try {
    if (!timingSafeEqual(Buffer.from(calculated, 'hex'), Buffer.from(hash, 'hex'))) {
      return null;
    }
  } catch {
    return null;
  }

  const userRaw = params.get('user');
  if (!userRaw) return null;
  return JSON.parse(userRaw) as TelegramUser;
}
