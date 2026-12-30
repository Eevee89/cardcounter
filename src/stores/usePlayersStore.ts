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

        players.value.push({
            username,
            score: 0,
            rank: 0
        });
    }

    const removePlayer = async (idx: number) => {
        const alert = await alertController.create({
            header: "Supprimer ce joueur ?",
            subHeader: "Action irréversible",
            cssClass: 'mosaic-alert',
            buttons: [
                { text: "Annuler", role: 'cancel' },
                { text: "Supprimer", role: 'confirm' }
            ],
        });

        await alert.present();
        const { data, role } = await alert.onDidDismiss();

        if (role !== 'confirm') {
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

    return {
        players,
        rankingStrategy,
        updateRankingStrategy,
        addPlayer,
        removePlayer,
        updateScore,
        incrementScore,
        decrementScore
    };
});