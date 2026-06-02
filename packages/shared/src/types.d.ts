export type Currency = 'TON' | 'STARS' | 'GIFTS';
export type GameStatus = 'waiting' | 'betting' | 'locked' | 'spinning' | 'finished';
export type DepositStatus = 'pending' | 'confirmed' | 'failed';
export type WithdrawalStatus = 'pending' | 'processing' | 'completed' | 'rejected';
export type TournamentPeriod = 'daily' | 'weekly' | 'monthly';
export type TournamentMetric = 'total_bet' | 'total_won';
export type UserRole = 'user' | 'moderator' | 'admin';
export interface WheelSector {
    userId: string;
    username: string;
    avatarUrl?: string;
    amount: number;
    currency: Currency;
    chancePercent: number;
}
export interface ProvablyFairReveal {
    serverSeed: string;
    serverSeedHash: string;
    clientSeed: string;
    nonce: number;
    result: number;
}
export interface BalanceSnapshot {
    ton: number;
    stars: number;
    gifts: number;
}
export interface ReferralStats {
    level1Count: number;
    level2Count: number;
    level1Earnings: number;
    level2Earnings: number;
}
