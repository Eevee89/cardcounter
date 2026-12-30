<template>
<div class="pill-field ion-margin-bottom">
    <div class="pill-header">
        <div class="pill-header-left">
            <label class="pill-label" :for="`player-name-${props.playerIdx}`">{{ playerRef?.username }}</label>
            <span
            class="podium-badge"
            :class="{
                'is-visible': rank >= 1 && rank <= 3,
                'is-gold': rank === 1,
                'is-silver': rank === 2,
                'is-bronze': rank === 3,
            }"
            >
            {{ podiumLabel(rank) }}
            </span>
        </div>

        <ion-button
            fill="clear"
            size="small"
            class="delete-player-btn"
            aria-label="Supprimer le joueur"
            @click="playersStore.removePlayer(props.playerIdx)"
            color="danger"
        >
            <ion-icon slot="icon-only" :icon="trashOutline" aria-hidden="true"></ion-icon>
        </ion-button>
    </div>

    <div class="pill-group" :class="{ 'is-free-input': !hasIncrement }">
        <ion-button
            v-if="hasIncrement"
            fill="clear"
            aria-label="Moins"
            @click="playersStore.decrementScore(props.playerIdx, props.increment)"
            :disabled="props.disabled"
        >
            <ion-icon slot="icon-only" :icon="remove"></ion-icon>
        </ion-button>

        <ion-input
            :id="`player-name-${props.playerIdx}`"
            type="number"
            inputmode="numeric"
            autocomplete="off"
            :autocorrect="false"
            :spellcheck="false"
            placeholder="0"
            :value="playerRef?.score ?? 0"
            class="pill-group-input"
            @ionChange="onScoreChange"
            :disabled="props.disabled"
        />

        <ion-button
            v-if="hasIncrement"
            fill="clear"
            aria-label="Plus"
            @click="playersStore.incrementScore(props.playerIdx, props.increment)"
            :disabled="props.disabled"
        >
            <ion-icon slot="icon-only" :icon="add"></ion-icon>
        </ion-button>
    </div>

    <span class="pill-helper">
        Précédent : {{ previousScore }}
    </span>
</div>
</template>

<script setup lang="ts">
import { usePlayersStore } from '@/stores/usePlayersStore';
import {
    IonInput,
    IonButton,
    IonIcon,
} from '@ionic/vue';
import type { InputCustomEvent } from '@ionic/vue';
import { add, remove, trashOutline } from 'ionicons/icons';
import { computed } from 'vue';

const props = defineProps({
    playerIdx: {
        type: Number,
        default: -1
    },
    increment: {
        type: Number,
        default: 0
    },
    disabled: {
        type: Boolean,
        default: false
    },
});

const playersStore = usePlayersStore();
const playerRef = computed(() => playersStore.players[props.playerIdx]);
const rank = computed(() => playerRef.value?.rank ?? 0);
const hasIncrement = computed(() => props.increment > 0);

const previousScore = computed(() => {
    const history = playerRef.value?.history;
    if (!history || history.length === 0) {
        return 0;
    }

    return history.length ? history[history.length - 1] : '--';
});

function onScoreChange(event: InputCustomEvent) {
    const raw = event.detail.value;
    if (raw === '' || raw === null || raw === undefined) {
        playersStore.updateScore(props.playerIdx, 0);
        return;
    }

    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
        playersStore.updateScore(props.playerIdx, parsed);
    }
}

function podiumLabel(currentRank: number): string {
    if (currentRank === 1) return '1er';
    if (currentRank === 2) return '2e';
    if (currentRank === 3) return '3e';
    return '';
}
</script>

<style scoped>
ion-input {
    height: 1em;
}

.pill-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.pill-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 24px;
    padding-inline-start: 14px;
    padding-inline-end: 4px;
}

.pill-header-left {
    display: flex;
    align-items: center;
    gap: 8px;
}

.pill-label {
    font-size: 0.78rem;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.8);
    transition: color 0.2s ease;
}

.pill-field:focus-within .pill-label {
    color: var(--ion-color-primary, #7ce8ff);
}

.podium-badge {
    display: inline-flex;
    align-items: center;
    padding: 2px 8px;
    border-radius: 9999px;
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.03em;
    opacity: 0;
    visibility: hidden;
    transform: scale(0.92);
    transition: opacity 0.18s ease, transform 0.18s ease, visibility 0.18s ease;
}

.podium-badge.is-visible {
    opacity: 1;
    visibility: visible;
    transform: scale(1);
}

.podium-badge.is-gold {
    background: #ffd23f;
    color: #14143a;
}

.podium-badge.is-silver {
    background: #dce3f0;
    color: #14143a;
}

.podium-badge.is-bronze {
    background: #ffb86c;
    color: #1b1108;
}

.delete-player-btn {
    --padding-start: 4px;
    --padding-end: 4px;
    --color: rgba(255, 255, 255, 0.65);
    --color-hover: var(--ion-color-tertiary, #ffb86c);
    min-height: 24px;
    height: 24px;
    margin: 0;
}

.pill-group {
    display: flex;
    align-items: center;
    min-height: 44px;
    background: rgba(17, 19, 43, 0.55);
    border: 1.5px solid rgba(124, 232, 255, 0.25);
    border-radius: 9999px;
    backdrop-filter: blur(8px);
    padding: 2px 6px;
    transition: border-color 0.2s ease, box-shadow 0.2s ease, padding 0.18s ease;
}

.pill-group.is-free-input {
    padding: 2px 18px;
}

.pill-group-input {
    flex: 1;
    min-width: 0;
    --background: transparent;
    --color: #ffffff;
    --placeholder-color: rgba(255, 255, 255, 0.55);
    --padding-start: 0;
    --padding-end: 0;
    --padding-top: 8px;
    --padding-bottom: 8px;
    --highlight-color-focused: transparent;
    --highlight-height: 0;
    text-align: center;
}

.pill-group.is-free-input .pill-group-input::part(native) {
    padding-inline: 6px;
}

.pill-group-input::part(native) {
    text-align: center;
}

.pill-group:focus-within {
    border-color: var(--ion-color-primary, #7ce8ff);
    box-shadow: 0 0 0 3px rgba(124, 232, 255, 0.2);
}

.pill-helper {
    padding-inline-start: 14px;
    font-size: 0.74rem;
    line-height: 1.2;
    color: rgba(255, 255, 255, 0.65);
    font-variant-numeric: tabular-nums;
}
</style>
