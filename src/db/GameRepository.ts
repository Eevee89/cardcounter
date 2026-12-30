import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import { Game } from '@/interfaces/Game';
import { GameStatus } from '@/types/GameStatus';
import { toRaw } from 'vue';

function cloneForIdb<T>(value: T): T {
    const raw = toRaw(value);

    try {
        return structuredClone(raw);
    } catch {
        return JSON.parse(JSON.stringify(raw)) as T;
    }
}

interface ScoreCounterDB extends DBSchema {
    games: {
        key: string;
        value: Game;
        indexes: {
            'by-updatedAt': number;
            'by-status': GameStatus;
        };
    };
}

const DB_NAME = 'score-counter-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<ScoreCounterDB>> | null = null;

function getDb() {
    if (!dbPromise) {
        dbPromise = openDB<ScoreCounterDB>(DB_NAME, DB_VERSION, {
            upgrade(db) {
                if (!db.objectStoreNames.contains('games')) {
                    const store = db.createObjectStore('games', { keyPath: 'id' });
                    store.createIndex('by-updatedAt', 'updatedAt');
                    store.createIndex('by-status', 'status');
                }
            },
        });
    }
    return dbPromise;
}

export async function saveGame(game: Game): Promise<void> {
    const db = await getDb();
    await db.put('games', {
        ...game,
        updatedAt: Date.now(),
        players: cloneForIdb(game.players),
    });
}

export async function getGame(id: string): Promise<Game | undefined> {
    const db = await getDb();
    return db.get('games', id);
}

export async function getAllGames(): Promise<Game[]> {
    const db = await getDb();
    const games = await db.getAllFromIndex('games', 'by-updatedAt');
    return games.reverse();
}

export async function getActiveGames(): Promise<Game[]> {
    const db = await getDb();
    const games = await db.getAllFromIndex('games', 'by-status', 'active');
    return games.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function getLatestActiveGame(): Promise<Game | undefined> {
    const games = await getActiveGames();
    return games[0];
}

export async function deleteGame(id: string): Promise<void> {
    const db = await getDb();
    await db.delete('games', id);
}