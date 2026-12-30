import {
    deleteGame,
    getGame,
    saveGame,
} from '@/db/GameRepository';
import { RANKING_STRATEGY } from '@/enum/RankingStrategy';
import { Game } from '@/interfaces/Game';
import Player from '@/interfaces/Player';
import { GameMode } from '@/types/GameMode';
import { RankingStrategy } from '@/types/RankingStrategy';
import { alertController } from '@ionic/vue';
import { defineStore } from 'pinia';
import { ref, Ref } from 'vue';

export const usePlayersStore = defineStore('players', () => {
    const currentGameId = ref<string>('');
    const title = ref<string>('Partie en cours');
    const mode = ref<GameMode>('incremental');
    const increment = ref<number>(1);
    const createdAt = ref<number>(Date.now());
    const rankingStrategy = ref<RankingStrategy>('GREATER');

    const players: Ref<Player[]> = ref([]);

    let saveTimer: ReturnType<typeof setTimeout> | null = null;

    const persistNow = async (status: 'active' | 'finished' = 'active') => {
        if (!currentGameId.value) {
            startNewGame({
                mode: mode.value,
                increment: increment.value,
                usernames: players.value.map((p) => p.username)
            });
        }

        if (saveTimer) {
            clearTimeout(saveTimer);
            saveTimer = null;
        }

        const payload: Game = {
            id: currentGameId.value,
            title: title.value,
            mode: mode.value,
            status,
            increment: increment.value,
            rankingStrategy: rankingStrategy.value,
            createdAt: createdAt.value,
            updatedAt: Date.now(),
            players: players.value,
        };

        await saveGame(payload);
    };

    const scheduleSave = (delay = 350) => {
        if (!currentGameId.value) return;
        if (saveTimer) clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
            void persistNow('active');
        }, delay);
    };

    const startNewGame = (options: {
        title?: string;
        mode: GameMode;
        increment: number;
        rankingStrategy?: RankingStrategy;
        usernames?: string[];
    }) => {
        currentGameId.value = crypto.randomUUID();
        title.value = options.title?.trim() || `Partie ${new Date().toLocaleDateString('fr-FR')}`;
        mode.value = options.mode;
        increment.value = options.increment;
        rankingStrategy.value = options.rankingStrategy ?? 'GREATER';
        createdAt.value = Date.now();
        players.value = (options.usernames ?? []).map((username) => ({
            username,
            score: 0,
            rank: 0,
            history: [0],
        }));

        rerankPlayers();
        void persistNow('active');
    };

    const loadGame = async (id: string) => {
        const game = await getGame(id);
        if (!game) return false;

        currentGameId.value = game.id;
        title.value = game.title;
        mode.value = game.mode;
        increment.value = game.increment;
        rankingStrategy.value = game.rankingStrategy ?? 'GREATER';
        createdAt.value = game.createdAt;
        players.value = structuredClone(game.players);

        rerankPlayers();
        return true;
    };

    const finishCurrentGame = async () => {
        if (!currentGameId.value) return;
        await persistNow('finished');
    };

    const finishGame = async (game: Game) => {
        game.status = 'finished';
        await saveGame(game);
    };

    const deleteSavedGame = async (id: string) => {
        await deleteGame(id);
        if (currentGameId.value === id) {
            currentGameId.value = '';
            players.value = [];
        }
    };

    const updateRankingStrategy = (strategy: RankingStrategy) => {
        rankingStrategy.value = strategy;
        rerankPlayers();
        scheduleSave();
    };

    const addPlayer = async (username: string) => {
        const usernameTaken = players.value.some(
            (p) => p.username.toLowerCase() === username.toLowerCase()
        );

        if (usernameTaken) {
            const alert = await alertController.create({
                header: "Pseudo déjà utilisé",
                subHeader: "Action impossible",
                cssClass: 'mosaic-alert',
                buttons: [{ text: "OK", role: 'confirm' }],
            });

            await alert.present();
            await alert.onDidDismiss();
            return;
        }

        const currentRounds = players.value[0]?.history.length ?? 1;
        players.value.push({
            username,
            score: 0,
            rank: 0,
            history: Array(currentRounds).fill(0),
        });

        rerankPlayers();
        void persistNow('active');
    };

    const removePlayer = async (idx: number) => {
        const alert = await alertController.create({
            header: "Supprimer ce joueur ?",
            subHeader: "Action irréversible",
            cssClass: 'mosaic-alert',
            buttons: [
                { text: "Annuler", role: 'cancel' },
                { text: "Supprimer", role: 'destructive' },
            ],
        });

        await alert.present();
        const { role } = await alert.onDidDismiss();

        if (role !== 'destructive') {
            return;
        }

        players.value.splice(idx, 1);

        rerankPlayers();
        void persistNow('active');
    };

    const updateScore = (playerIdx: number, score: number) => {
        players.value[playerIdx].score = score;
        rerankPlayers();
        scheduleSave();
    };

    const incrementScore = (playerIdx: number, step: number) => {
        players.value[playerIdx].score += step;
        rerankPlayers();
        scheduleSave();
    };

    const decrementScore = (playerIdx: number, step: number) => {
        players.value[playerIdx].score -= step;
        rerankPlayers();
        scheduleSave();
    };

    const rerankPlayers = () => {
        const scores = players.value.map((player, idx) => ({
            idx,
            score: player.score,
        }));

        scores.sort((a, b) => (a.score - b.score) * RANKING_STRATEGY[rankingStrategy.value]);

        for (const key in scores) {
            const k = Number(key);
            const rank = k < 3 ? k + 1 : 0;
            players.value[scores[key].idx].rank = rank;
        }
    };

    const endRound = async () => {
        const alert = await alertController.create({
            header: "Finir la manche ?",
            subHeader: "Action réversible",
            message: "Les scores seront ajoutés à l'historique de la partie. Vous pourrez toujours supprimer la manche.",
            cssClass: 'mosaic-alert',
            buttons: [
                { text: "Annuler", role: 'cancel' },
                { text: "Finir", role: 'confirm' },
            ],
        });

        await alert.present();
        const { role } = await alert.onDidDismiss();

        if (role !== 'confirm') {
            return false;
        }

        for (const player of players.value) {
            player.history.push(player.score);
        }

        rerankPlayers();
        await persistNow('active');
        return true;
    };

    const removeRound = async (roundIndex: number) => {
        if (roundIndex <= 0) return;

        for (const player of players.value) {
            if (player.history && roundIndex < player.history.length) {
                player.history.splice(roundIndex, 1);
                player.score = player.history[player.history.length - 1] ?? 0;
            }
        }

        rerankPlayers();
        await persistNow('active');
    };

    return {
        currentGameId,
        title,
        mode,
        increment,
        players,
        rankingStrategy,
        startNewGame,
        loadGame,
        finishCurrentGame,
        finishGame,
        deleteSavedGame,
        persistNow,
        updateRankingStrategy,
        addPlayer,
        removePlayer,
        updateScore,
        incrementScore,
        decrementScore,
        endRound,
        removeRound,
    };
});