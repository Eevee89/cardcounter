import { GameMode } from "@/types/GameMode";
import Player from "./Player";
import { GameStatus } from "@/types/GameStatus";
import type { RankingStrategy } from '@/types/RankingStrategy';

export interface Game {
    id: string;
    title: string;
    mode: GameMode;
    status: GameStatus;
    increment: number;
    rankingStrategy: RankingStrategy;
    createdAt: number;
    updatedAt: number;
    players: Player[];
}