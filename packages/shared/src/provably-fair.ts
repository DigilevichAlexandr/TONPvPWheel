import { createHash, createHmac, randomBytes } from 'crypto';

export function generateServerSeed(): string {
  return randomBytes(32).toString('hex');
}

export function hashServerSeed(serverSeed: string): string {
  return createHash('sha256').update(serverSeed).digest('hex');
}

/** Deterministic float in [0, 1) from seeds */
export function rollResult(serverSeed: string, clientSeed: string, nonce: number): number {
  const hmac = createHmac('sha256', serverSeed)
    .update(`${clientSeed}:${nonce}`)
    .digest('hex');
  const slice = hmac.slice(0, 13);
  const intVal = parseInt(slice, 16);
  return intVal / Math.pow(2, 52);
}

/** Pick winner index by weighted bank shares */
export function pickWinnerIndex(
  amounts: number[],
  roll: number,
): number {
  const total = amounts.reduce((a, b) => a + b, 0);
  if (total <= 0) return 0;
  let cursor = roll * total;
  for (let i = 0; i < amounts.length; i++) {
    cursor -= amounts[i];
    if (cursor < 0) return i;
  }
  return amounts.length - 1;
}

export function verifyProvablyFair(params: {
  serverSeed: string;
  serverSeedHash: string;
  clientSeed: string;
  nonce: number;
  expectedRoll?: number;
}): { valid: boolean; roll: number; hashMatch: boolean } {
  const hashMatch = hashServerSeed(params.serverSeed) === params.serverSeedHash;
  const roll = rollResult(params.serverSeed, params.clientSeed, params.nonce);
  const rollOk =
    params.expectedRoll === undefined ||
    Math.abs(roll - params.expectedRoll) < 1e-12;
  return { valid: hashMatch && rollOk, roll, hashMatch };
}
