<template>
<ion-page>
    <ion-header :translucent="true">
        <ion-toolbar>
            <ion-buttons slot="start">
                <ion-menu-button color="primary"></ion-menu-button>
            </ion-buttons>
            <ion-title color="light">Compteur incrémental</ion-title>
            <ion-buttons slot="end">
                <ion-button color="secondary" @click="isOpen = true">
                    <ion-icon slot="icon-only" :icon="settingsOutline"></ion-icon>
                </ion-button>
            </ion-buttons>
        </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
        <ion-row class="ion-justify-content-center">
            <ion-col size="10" class="ion-text-center">
                <player-pill v-for="(p, i) in playersStore.players" :key="i" :player-idx="i" :increment="increment"></player-pill>
                <ion-button class="ion-margin-top" fill="outline" shape="round"  @click="addPlayer" color="secondary">Ajouter un joueur</ion-button>
            </ion-col>
        </ion-row>

        <ion-modal :is-open="isOpen" class="alert-like-modal" @didDismiss="isOpen = false">
            <div class="wrapper">
            <h3>Modifier</h3>

            <ion-select v-model="selectedStrategy" label="Fruit" interface="alert">
                <ion-select-option value="lower">Plus petit gagne</ion-select-option>
                <ion-select-option value="greater">Plus grand gagne</ion-select-option>
            </ion-select>

            <ion-input
                v-model="increment"
                label="Commentaire"
                type="number"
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
import { settingsOutline } from 'ionicons/icons';

const playersStore = usePlayersStore();
const increment = ref(0);

const addPlayer = async () => {
    const alert = await alertController.create({
        header: "Renseignez le pseudo",
        subHeader: "Action irréversible",
        cssClass: 'mosaic-alert',
        inputs: [{
            name: 'username',
            attributes: {
                maxlength: 28,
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

const isOpen = ref(false);
const selectedStrategy = ref(playersStore.rankingStrategy.toLowerCase());
const tmpIncrement = computed(() => increment.value);

function confirm() {
    isOpen.value = false;

    playersStore.updateRankingStrategy(selectedStrategy.value === 'lower' ? 'LOWER' : 'GREATER');
    increment.value = tmpIncrement.value > 0 ? tmpIncrement.value : 0;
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
