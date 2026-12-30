<template>
<ion-page>
    <ion-header :translucent="true">
        <ion-toolbar>
            <ion-buttons slot="start">
                <ion-back-button color="light"></ion-back-button>
            </ion-buttons>
            <ion-title color="light">Évolution des scores</ion-title>
        </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
        <div class="score-chart-card">
            <canvas ref="canvasRef"></canvas>
        </div>

        <div class="rounds-table-card">
            <div class="table-scroll">
                <table class="rounds-table">
                    <thead>
                        <tr>
                            <th class="sticky-col">Manche</th>
                            <th
                                v-for="(player, pIdx) in playersStore.players"
                                :key="`head-${pIdx}`"
                            >
                                {{ player.username || `J${pIdx + 1}` }}
                            </th>
                            <th class="action-col" aria-label="Actions"></th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr v-for="roundIdx in roundIndices" :key="`round-${roundIdx}`">
                            <td class="sticky-col round-label">
                                {{ roundIdx === 0 ? 'Début' : `M${roundIdx}` }}
                            </td>

                            <td
                                v-for="(player, pIdx) in playersStore.players"
                                :key="`cell-${roundIdx}-${pIdx}`"
                                class="score-cell"
                            >
                                {{ player.history?.[roundIdx] ?? '—' }}
                            </td>

                            <td class="action-col">
                                <ion-button
                                    v-if="roundIdx > 0"
                                    fill="clear"
                                    size="small"
                                    class="delete-round-btn"
                                    color="danger"
                                    :aria-label="`Supprimer la manche ${roundIdx}`"
                                    @click="confirmDeleteRound(roundIdx)"
                                >
                                    <ion-icon slot="icon-only" :icon="trashOutline" aria-hidden="true"></ion-icon>
                                </ion-button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </ion-content>
</ion-page>
</template>

<script setup lang="ts">
import {
    Chart,
    LineController,
    LineElement,
    PointElement,
    LinearScale,
    CategoryScale,
    Tooltip,
    Legend,
    Filler,
    type ChartConfiguration,
} from 'chart.js';
import {
    IonButtons,
    IonButton,
    IonContent,
    IonHeader,
    IonBackButton,
    IonIcon,
    IonPage,
    IonTitle,
    IonToolbar,
    alertController,
} from '@ionic/vue';
import { trashOutline } from 'ionicons/icons';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { usePlayersStore } from '@/stores/usePlayersStore';

Chart.register(
    LineController,
    LineElement,
    PointElement,
    LinearScale,
    CategoryScale,
    Tooltip,
    Legend,
    Filler
);

const playersStore = usePlayersStore();

const canvasRef = ref<HTMLCanvasElement | null>(null);
let chartInstance: Chart<'line'> | null = null;

const PALETTE = [
    '#7ce8ff',
    '#ffb86c',
    '#c792ea',
    '#ffd23f',
    '#00e5c3',
    '#ff6b8b',
    '#ff9ef8',
    '#82aaff',
    '#a6e22e',
    '#ff7a59'
];

const maxRounds = computed(() =>
    playersStore.players.reduce((max, p) => Math.max(max, p.history?.length ?? 0), 0)
);

const roundIndices = computed(() =>
    Array.from({ length: maxRounds.value }, (_, i) => i)
);

const chartData = computed(() => {
    const labels = roundIndices.value.map((i) => (i === 0 ? 'Début' : `M${i}`));

    const datasets = playersStore.players.map((player, idx) => {
        const color = PALETTE[idx % PALETTE.length];
        return {
            label: player.username || `Joueur ${idx + 1}`,
            data: player.history ?? [player.score],
            borderColor: color,
            backgroundColor: `${color}26`,
            borderWidth: 2.5,
            tension: 0.25,
            pointRadius: 3,
            pointHoverRadius: 5,
            fill: false,
        };
    });

    return { labels, datasets };
});

function buildConfig(): ChartConfiguration<'line'> {
    return {
        type: 'line',
        data: chartData.value,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                legend: {
                    labels: {
                        color: 'rgba(255, 255, 255, 0.9)',
                        usePointStyle: true,
                        boxWidth: 8,
                    },
                },
                tooltip: {
                    backgroundColor: 'rgba(17, 19, 43, 0.92)',
                    titleColor: '#7ce8ff',
                    bodyColor: '#ffffff',
                    borderColor: 'rgba(124, 232, 255, 0.35)',
                    borderWidth: 1,
                },
            },
            scales: {
                x: {
                    ticks: { color: 'rgba(255, 255, 255, 0.7)' },
                    grid: { color: 'rgba(255, 255, 255, 0.08)' },
                },
                y: {
                    ticks: { color: 'rgba(255, 255, 255, 0.7)' },
                    grid: { color: 'rgba(255, 255, 255, 0.12)' },
                },
            },
        },
    };
}

async function confirmDeleteRound(roundIdx: number) {
    const alert = await alertController.create({
        header: `Supprimer M${roundIdx} ?`,
        message: 'Cette manche sera retirée du graphique et des scores.',
        cssClass: 'mosaic-alert',
        buttons: [
            { text: 'Annuler', role: 'cancel' },
            {
                text: 'Supprimer',
                role: 'destructive',
                handler: () => {
                    playersStore.removeRound(roundIdx);
                },
            },
        ],
    });

    await alert.present();
}

onMounted(() => {
    if (!canvasRef.value) return;
    chartInstance = new Chart(canvasRef.value, buildConfig());
});

watch(
    chartData,
    (next) => {
        if (!chartInstance) return;
        chartInstance.data = next;
        chartInstance.update();
    },
    { deep: true }
);

onBeforeUnmount(() => {
    chartInstance?.destroy();
    chartInstance = null;
});
</script>

<style scoped>
.score-chart-card {
    position: relative;
    height: 240px;
    padding: 12px 14px;
    margin-bottom: 16px;
    border-radius: 20px;
    background: rgba(17, 19, 43, 0.55);
    border: 1.5px solid rgba(124, 232, 255, 0.25);
    backdrop-filter: blur(8px);
}

.rounds-table-card {
    border-radius: 20px;
    background: rgba(17, 19, 43, 0.55);
    border: 1.5px solid rgba(124, 232, 255, 0.25);
    backdrop-filter: blur(8px);
    overflow: hidden;
}

.table-scroll {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
}

.rounds-table {
    width: 100%;
    border-collapse: collapse;
    color: #ffffff;
    font-size: 0.88rem;
    font-variant-numeric: tabular-nums;
}

.rounds-table th,
.rounds-table td {
    padding: 10px 12px;
    text-align: center;
    white-space: nowrap;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.rounds-table tbody tr:last-child td {
    border-bottom: none;
}

.rounds-table thead th {
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--ion-color-primary, #7ce8ff);
    background: rgba(17, 19, 43, 0.75);
}

.sticky-col {
    position: sticky;
    left: 0;
    z-index: 1;
    text-align: left !important;
    background: rgba(17, 19, 43, 0.85);
}

.round-label {
    font-weight: 600;
    color: rgba(255, 255, 255, 0.85);
}

.score-cell {
    color: #ffffff;
}

.action-col {
    width: 44px;
    padding-inline: 4px !important;
}

.delete-round-btn {
    --padding-start: 4px;
    --padding-end: 4px;
    --color: rgba(255, 255, 255, 0.6);
    --color-hover: var(--ion-color-tertiary, #ffb86c);
    min-height: 28px;
    height: 28px;
    margin: 0;
}
</style>