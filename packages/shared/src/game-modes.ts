/** Future game modes — architecture hooks */
export enum GameMode {
  Wheel = 'wheel',
  CoinFlip = 'coin_flip',
  Crash = 'crash',
  Dice = 'dice',
  Cases = 'cases',
  Jackpot = 'jackpot',
  Battles = 'battles',
  PvpDuel = 'pvp_duel',
  Roulette = 'roulette',
}

export const GAME_MODE_LABELS: Record<GameMode, string> = {
  [GameMode.Wheel]: 'PvP Wheel',
  [GameMode.CoinFlip]: 'Coin Flip',
  [GameMode.Crash]: 'Crash',
  [GameMode.Dice]: 'Dice',
  [GameMode.Cases]: 'Cases',
  [GameMode.Jackpot]: 'Jackpot',
  [GameMode.Battles]: 'Battles',
  [GameMode.PvpDuel]: 'PvP Duel',
  [GameMode.Roulette]: 'Roulette',
};
