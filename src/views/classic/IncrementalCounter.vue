<template>
<ion-page>
    <ion-header :translucent="true">
        <ion-toolbar>
            <ion-buttons slot="start">
                <ion-menu-button color="primary"></ion-menu-button>
            </ion-buttons>
            <ion-title color="light">Compteur incr.</ion-title>
            <ion-buttons slot="end">
                <ion-button v-if="playersStore.currentGameId" color="secondary" @click="finishGame">
                    <ion-icon slot="icon-only" :icon="flagOutline"></ion-icon>
                </ion-button>
                <ion-button color="secondary" router-direction="forward" :router-link="'/chart'">
                    <ion-icon slot="icon-only" :icon="barChartOutline"></ion-icon>
                </ion-button>
                <ion-button color="secondary" @click="isOpen = true">
                    <ion-icon slot="icon-only" :icon="settingsOutline"></ion-icon>
                </ion-button>
            </ion-buttons>
        </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
        <ion-row class="ion-justify-content-center">
            <ion-col size="10" class="ion-text-center">
                <player-pill v-for="(p, i) in playersStore.players" :key="i" :player-idx="i" :increment="increment" :disabled="!isRoundActive"></player-pill>
                
                <ion-button v-if="!isRoundActive" class="ion-margin-top" fill="outline" shape="round"  @click="addPlayer" color="primary">Ajouter un joueur</ion-button>

                <ion-row v-if="playersStore.players.length">
                    <ion-col v-if="!isRoundActive">
                        <ion-button class="ion-margin-top" fill="outline" shape="round" @click="isRoundActive = true" color="secondary">Nouvelle manche</ion-button>
                    </ion-col>
                    <ion-col v-if="isRoundActive">
                        <ion-button class="ion-margin-top" fill="outline" shape="round" @click="endRound" color="secondary">Fin de la manche</ion-button>
                    </ion-col>
                </ion-row>
            </ion-col>
        </ion-row>

        <ion-modal :is-open="isOpen" class="alert-like-modal" @didDismiss="isOpen = false">
            <div class="wrapper">
                <h3>Paramètres du compteur</h3>

                <ion-select v-model="selectedStrategy" label="Stratégie" interface="alert">
                    <ion-select-option value="lower">Plus petit gagne</ion-select-option>
                    <ion-select-option value="greater">Plus grand gagne</ion-select-option>
                </ion-select>

                <ion-input
                    v-model="increment"
                    label="Incrément"
                    type="number"
                    inputmode="numeric"
                    autocomplete="off"
                    :autocorrect="false"
                    :spellcheck="false"
                    min="0"
                    placeholder="Modifier l'incrément..."
                />

                <div class="actions">
                    <ion-button fill="clear" @click="isOpen = false">Annuler</ion-button>
                    <ion-button fill="clear" @click="confirm">OK</ion-button>
                </div>
            </div>
        </ion-modal>
    </ion-content>
</ion-page>
</template>

<script setup lang="ts">
import PlayerPill from '@/components/PlayerPill.vue';
import { usePlayersStore } from '@/stores/usePlayersStore';
import {
    IonButtons,
    IonContent,
    IonHeader,
    IonMenuButton,
    IonPage,
    IonTitle,
    IonToolbar,
    IonRow,
    IonCol,
    IonButton,
    IonIcon,
    IonModal,
    IonSelect,
    IonSelectOption,
    IonInput
} from '@ionic/vue';
import { alertController } from '@ionic/vue';
import { ref, computed } from 'vue';
import { barChartOutline, flagOutline, settingsOutline } from 'ionicons/icons';

const playersStore = usePlayersStore();
const increment = ref(1);
const isRoundActive = ref(false);
const isOpen = ref(false);
const selectedStrategy = ref(playersStore.rankingStrategy.toLowerCase());
const tmpIncrement = computed(() => increment.value);

const addPlayer = async () => {
    const alert = await alertController.create({
        header: "Renseignez le pseudo",
        subHeader: "Action irréversible",
        cssClass: 'mosaic-alert',
        inputs: [{
            name: 'username',
            attributes: {
                maxlength: 28,
                autocomplete: false
            },
            type: 'text'
        }],
        buttons: [
            { text: "Annuler", role: 'cancel' },
            { text: "Ajouter", role: 'confirm' }
        ],
    });

    await alert.present();
    const { data, role } = await alert.onDidDismiss();

    if (role === 'confirm') {
        await playersStore.addPlayer(data.values.username);
    }
}

const confirm = () => {
    isOpen.value = false;

    playersStore.updateRankingStrategy(selectedStrategy.value === 'lower' ? 'LOWER' : 'GREATER');
    increment.value = tmpIncrement.value > 0 ? tmpIncrement.value : 0;
}

const endRound = async () => {
    const result = await playersStore.endRound();
    if (result) {
        isRoundActive.value = false;
    }
}

const finishGame = async () => {
    const alert = await alertController.create({
        header: 'Finir la partie en cours ?',
        subHeader: "Action irréversible",
        cssClass: 'mosaic-alert',
        buttons: [
            { text: 'Annuler', role: 'cancel' },
            {
                text: 'Finir',
                role: 'confirm',
                handler: async () => {
                    await playersStore.finishCurrentGame();

                    playersStore.startNewGame({
                        mode: 'incremental',
                        increment: increment.value,
                        usernames: playersStore.players.map((p) => p.username)
                    });
                },
            },
        ],
    });

    await alert.present();
}
</script>

<style scoped>
#container {
    text-align: center;
    position: absolute;
    left: 0;
    right: 0;
    top: 50%;
    transform: translateY(-50%);
}

#container strong {
    font-size: 20px;
    line-height: 26px;
}

#container p {
    font-size: 16px;
    line-height: 22px;
    color: #8c8c8c;
    margin: 0;
}

#container a {
    text-decoration: none;
}
</style>
