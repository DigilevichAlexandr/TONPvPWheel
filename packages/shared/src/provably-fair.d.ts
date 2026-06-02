export declare function generateServerSeed(): string;
export declare function hashServerSeed(serverSeed: string): string;
export declare function rollResult(serverSeed: string, clientSeed: string, nonce: number): number;
export declare function pickWinnerIndex(amounts: number[], roll: number): number;
export declare function verifyProvablyFair(params: {
    serverSeed: string;
    serverSeedHash: string;
    clientSeed: string;
    nonce: number;
    expectedRoll?: number;
}): {
    valid: boolean;
    roll: number;
    hashMatch: boolean;
};
