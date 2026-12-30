<template>
<ion-page>
    <ion-header :translucent="true">
        <ion-toolbar>
            <ion-buttons slot="start">
                <ion-menu-button color="primary"></ion-menu-button>
            </ion-buttons>
            <ion-title color="light">Mes parties</ion-title>
        </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
        <div v-if="!isLoading && games.length === 0" class="empty-state">
            <ion-icon :icon="gameControllerOutline" class="empty-icon" aria-hidden="true"></ion-icon>
            <p class="empty-title">Aucune partie sauvegardée</p>
            <p class="empty-subtitle">Lance une nouvelle partie pour la retrouver ici.</p>
        </div>

        <div v-else class="games-list">
            <div
                v-for="(game, i) in games"
                :key="game.id"
                class="game-card"
                :class="{ 'is-current': game.id === playersStore.currentGameId }"
                role="button"
                tabindex="0"
                @click="openGame(game)"
                @keydown.enter.prevent="openGame(game)"
                @keydown.space.prevent="openGame(game)"
            >
                <div class="game-card-header">
                    <div class="game-meta">
                        <span class="game-title">{{ game.title }}</span>
                        <div class="game-badges">
                            <span class="badge badge-mode">{{ modeLabel(game.mode) }}</span>
                            <span
                                class="badge"
                                :class="game.status === 'active' ? 'badge-active' : 'badge-finished'"
                            >
                                {{ game.status === 'active' ? 'En cours' : 'Terminée' }}
                            </span>
                        </div>
                    </div>

                    <ion-button v-if="game.status != 'finished'"
                        fill="clear"
                        size="small"
                        class="finish-game-btn"
                        aria-label="Finir la partie"
                        @click.stop="confirmFinish(i)"
                    >
                        <ion-icon slot="icon-only" size="small" :icon="flagOutline" color="secondary" aria-hidden="true"></ion-icon>
                    </ion-button>
                    <ion-button
                        fill="clear"
                        size="small"
                        class="delete-game-btn"
                        aria-label="Supprimer la partie"
                        @click.stop="confirmDelete(game)"
                    >
                        <ion-icon slot="icon-only" size="small" :icon="trashOutline" color="danger" aria-hidden="true"></ion-icon>
                    </ion-button>
                </div>

                <div class="game-date">
                    <ion-icon :icon="calendarOutline" aria-hidden="true"></ion-icon>
                    <span>{{ formatDate(game.updatedAt) }}</span>
                </div>

                <!-- Liste des joueurs + score final -->
                <div v-if="game.players.length > 0" class="players-grid">
                    <div
                        v-for="(player, idx) in sortedPlayers(game)"
                        :key="`${game.id}-${idx}`"
                        class="player-chip"
                        :class="{ 'is-leader': idx === 0 }"
                    >
                        <span class="player-name">{{ player.username || `Joueur ${idx + 1}` }}</span>
                        <span class="player-score">{{ player.score }}</span>
                    </div>
                </div>
                <p v-else class="no-players">Aucun joueur</p>
            </div>
        </div>
    </ion-content>
</ion-page>
</template>

<script setup lang="ts">
import {
    IonMenuButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonPage,
    IonTitle,
    IonToolbar,
    alertController,
    onIonViewWillEnter,
} from '@ionic/vue';
import {
    calendarOutline,
    flagOutline,
    gameControllerOutline,
    trashOutline,
} from 'ionicons/icons';
import { ref } from 'vue';
import { getAllGames } from '@/db/GameRepository';
import { RANKING_STRATEGY } from '@/enum/RankingStrategy';
import { usePlayersStore } from '@/stores/usePlayersStore';
import { Game } from '@/interfaces/Game';
import { GameMode } from '@/types/GameMode';
import { useRouterStore } from '@/stores/useRouterStore';

const playersStore = usePlayersStore();
const routerStore = useRouterStore();

const games = ref<Game[]>([]);
const isLoading = ref(true);

const loadGames = async () => {
    isLoading.value = true;
    try {
        games.value = await getAllGames();
    } finally {
        isLoading.value = false;
    }
};

onIonViewWillEnter(() => {
    void loadGames();
});

const modeLabel = (mode: GameMode): string => {
    switch (mode) {
        case 'incremental':
            return 'Incrémental';
        case 'free':
            return 'Saisie libre';
        case 'tarot':
            return 'Tarot';
        default:
            return mode;
    }
};

const formatDate = (timestamp: number): string => {
    return new Intl.DateTimeFormat('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(timestamp));
};

const sortedPlayers = (game: Game) => {
    const direction = RANKING_STRATEGY[game.rankingStrategy ?? 'GREATER'];
    return [...game.players].sort((a, b) => (a.score - b.score) * direction);
};

const openGame = async (game: Game) => {
    const alert = await alertController.create({
        header: 'Charger cette partie ?',
        subHeader: game.title,
        cssClass: 'mosaic-alert',
        buttons: [
            { text: "Annuler", role: 'cancel' },
            { text: "Charger", role: 'confirm' },
        ],
    });

    await alert.present();
    const { role } = await alert.onDidDismiss();

    if (role !== 'confirm') {
        return;
    }
        
    const loaded = await playersStore.loadGame(game.id);
    if (!loaded) return;

    await routerStore.switchMenu(game.mode);
};

const confirmFinish = async (i: number) => {
    const game = games.value[i];

    const alert = await alertController.create({
        header: 'Finir cette partie ?',
        subHeader: game.title,
        message: 'Cette action est irréversible.',
        cssClass: 'mosaic-alert',
        buttons: [
            { text: 'Annuler', role: 'cancel' },
            {
                text: 'Finir',
                role: 'confirm',
                handler: async () => {
                    await playersStore.finishGame(game);
                    game.status = 'finished';
                    games.value[i] = game;
                },
            },
        ],
    });

    await alert.present();
};

const confirmDelete = async (game: Game) => {
    const alert = await alertController.create({
        header: 'Supprimer cette partie ?',
        subHeader: game.title,
        message: 'Cette action est irréversible.',
        cssClass: 'mosaic-alert',
        buttons: [
            { text: 'Annuler', role: 'cancel' },
            {
                text: 'Supprimer',
                role: 'destructive',
                handler: async () => {
                    await playersStore.deleteSavedGame(game.id);
                    games.value = games.value.filter((g) => g.id !== game.id);
                },
            },
        ],
    });

    await alert.present();
};
</script>

<style scoped>
.empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 48px 20px;
    color: rgba(255, 255, 255, 0.75);
}

.empty-icon {
    font-size: 2.6rem;
    color: var(--ion-color-primary, #7ce8ff);
    opacity: 0.7;
    margin-bottom: 12px;
}

.empty-title {
    margin: 0 0 6px;
    font-size: 1rem;
    font-weight: 700;
    color: #ffffff;
}

.empty-subtitle {
    margin: 0;
    font-size: 0.85rem;
    color: rgba(255, 255, 255, 0.6);
}

.games-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.game-card {
    padding: 14px 16px;
    border-radius: 20px;
    background: rgba(17, 19, 43, 0.55);
    border: 1.5px solid rgba(124, 232, 255, 0.25);
    backdrop-filter: blur(8px);
    cursor: pointer;
    transition: transform 0.16s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.game-card:active {
    transform: scale(0.985);
}

.game-card.is-current {
    border-color: var(--ion-color-primary, #7ce8ff);
    box-shadow: 0 0 0 2px rgba(124, 232, 255, 0.18);
}

.game-card-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
}

.game-meta {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-width: 0;
}

.game-title {
    font-size: 1rem;
    font-weight: 700;
    color: #ffffff;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.game-badges {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
}

.badge {
    display: inline-flex;
    align-items: center;
    padding: 2px 8px;
    border-radius: 9999px;
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.03em;
    text-transform: uppercase;
}

.badge-mode {
    background: rgba(199, 146, 234, 0.22);
    color: #c792ea;
}

.badge-active {
    background: rgba(124, 232, 255, 0.2);
    color: #7ce8ff;
}

.badge-finished {
    background: rgba(255, 184, 108, 0.2);
    color: #ffb86c;
}

.delete-game-btn, 
.finish-game-btn {
    --padding-start: 4px;
    --padding-end: 4px;
    --color: rgba(255, 255, 255, 0.55);
    --color-hover: var(--ion-color-tertiary, #ffb86c);
    min-height: 28px;
    height: 28px;
    margin: -2px -4px 0 0;
}

.game-date {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-top: 8px;
    font-size: 0.76rem;
    color: rgba(255, 255, 255, 0.65);
}

.players-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 12px;
}

.player-chip {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 4px 10px;
    border-radius: 9999px;
    background: rgba(255, 255, 255, 0.08);
    font-size: 0.8rem;
    font-variant-numeric: tabular-nums;
}

.player-chip.is-leader {
    background: rgba(255, 210, 63, 0.16);
    border: 1px solid rgba(255, 210, 63, 0.45);
}

.player-name {
    color: rgba(255, 255, 255, 0.9);
    font-weight: 500;
}

.player-score {
    color: var(--ion-color-primary, #7ce8ff);
    font-weight: 700;
}

.player-chip.is-leader .player-score {
    color: #ffd23f;
}

.no-players {
    margin: 10px 0 0;
    font-size: 0.8rem;
    color: rgba(255, 255, 255, 0.5);
}
</style>