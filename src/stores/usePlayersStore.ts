import { RANKING_STRATEGY, RankingStrategy } from '@/enum/RankingStrategy';
import Player from '@/interfaces/Player';
import { alertController } from '@ionic/vue';
import { defineStore } from 'pinia';
import { ref, Ref } from 'vue';

export const usePlayersStore = defineStore('theme', () => {
    let rankingStrategy: RankingStrategy = 'GREATER';

    const players: Ref<Player[]> = ref([]);

    const updateRankingStrategy = (strategy: RankingStrategy) => {
        rankingStrategy = strategy;
    }

    const addPlayer = async (username: string) => {
        const usernameTaken = players.value.some((p) => p.username.toLowerCase() === username.toLowerCase());

        if (usernameTaken) {
            const alert = await alertController.create({
                header: "Pseudo déjà utilisé",
                subHeader: "Action impossible",
                cssClass: 'mosaic-alert',
                buttons: [
                    { text: "OK", role: 'confirm' }
                ],
            });

            await alert.present();
            const { data, role } = await alert.onDidDismiss();

            return;
        }

        const currentRounds = players.value[0]?.history.length ?? 1;
        players.value.push({
            username,
            score: 0,
            rank: 0,
            history: Array(currentRounds).fill(0)
        });
    }

    const removePlayer = async (idx: number) => {
        const alert = await alertController.create({
            header: "Supprimer ce joueur ?",
            subHeader: "Action irréversible",
            cssClass: 'mosaic-alert',
            buttons: [
                { text: "Annuler", role: 'cancel' },
                { text: "Supprimer", role: 'destructive' }
            ],
        });

        await alert.present();
        const { data, role } = await alert.onDidDismiss();

        if (role !== 'destructive') {
            return;
        }

        players.value.splice(idx, 1);

        rerankPlayers();
    }

    const updateScore = (playerIdx: number, score: number) => {
        players.value[playerIdx].score = score;

        rerankPlayers();
    }

    const incrementScore = (playerIdx: number, increment: number) => {
        players.value[playerIdx].score += increment;

        rerankPlayers();
    }

    const decrementScore = (playerIdx: number, decrement: number) => {
        players.value[playerIdx].score -= decrement;

        rerankPlayers();
    }

    const rerankPlayers = () => {
        const scores = players.value.map((player, idx) => {
            return { idx: idx, score: player.score }
        });

        scores.sort((a, b) => (a.score - b.score) * RANKING_STRATEGY[rankingStrategy]);

        for (const key in scores) {
            const k = Number(key);
            const rank = k < 3 ? k + 1 : 0;
            players.value[scores[key].idx].rank = rank;
        }
    }

    const endRound = async () => {
        const alert = await alertController.create({
            header: "Finir la manche ?",
            subHeader: "Action réversible",
            message: "Les scores seront ajoutés à l'historique de la partie. Vous pourrez toujours supprimer la manche.",
            cssClass: 'mosaic-alert',
            buttons: [
                { text: "Annuler", role: 'cancel' },
                { text: "Finir", role: 'confirm' }
            ],
        });

        await alert.present();
        const { data, role } = await alert.onDidDismiss();

        if (role !== 'confirm') {
            return false;
        }

        for (const player of players.value) {
            player.history.push(player.score);
        }

        rerankPlayers();
        return true;
    }

    const removeRound = async (roundIndex: number) => {
        if (roundIndex <= 0) return;

        for (const player of players.value) {
            if (player.history && roundIndex < player.history.length) {
                player.history.splice(roundIndex, 1);
                player.score = player.history[player.history.length - 1] ?? 0;
            }
        }

        rerankPlayers();
    }

    return {
        players,
        rankingStrategy,
        updateRankingStrategy,
        addPlayer,
        removePlayer,
        updateScore,
        incrementScore,
        decrementScore,
        endRound,
        removeRound
    };
});