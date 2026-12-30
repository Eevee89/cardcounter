export enum RANKING_STRATEGY {
    'GREATER' = -1,
    'LOWER' = 1
}

export type RankingStrategy = keyof typeof RANKING_STRATEGY;