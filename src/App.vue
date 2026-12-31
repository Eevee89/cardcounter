<template>
  <ion-app>
    <ion-split-pane content-id="main-content">
      <ion-menu content-id="main-content" type="overlay">
        <ion-content>
          <ion-list id="classic-list">
            <ion-list-header><ion-text color="light">Compteurs classiques</ion-text></ion-list-header>
            <ion-note></ion-note>

            <ion-menu-toggle :auto-hide="false" v-for="(p, i) in classicCounters" :key="i">
              <ion-item
                @click="routerStore.selectedIndex = i"
                router-direction="root"
                :router-link="p.url"
                lines="none"
                :detail="false"
                class="hydrated"
                :class="{ selected: routerStore.isSelected(i) }"
              >
                <ion-icon aria-hidden="true" slot="start" :src="p.icon" :color="routerStore.isSelected(i) ? 'primary' : 'secondary'"></ion-icon>
                <ion-label :color="routerStore.isSelected(i) ? 'primary' : 'light'">{{ p.title }}</ion-label>
              </ion-item>
            </ion-menu-toggle>
          </ion-list>
          <ion-list id="specific-list">
            <ion-list-header><ion-text color="light">Compteurs spécifiques</ion-text></ion-list-header>
            <ion-note></ion-note>

            <ion-menu-toggle :auto-hide="false" v-for="(p, i) in specificCounters" :key="i+classicCounters.length">
              <ion-item
                @click="routerStore.selectedIndex = i+classicCounters.length"
                router-direction="root"
                :router-link="p.url"
                lines="none"
                :detail="false"
                class="hydrated"
                :class="{ selected: routerStore.isSelected(i + classicCounters.length) }"
                :disabled="true"
              >
                <ion-icon aria-hidden="true" slot="start" :src="p.icon" :color="routerStore.isSelected(i + classicCounters.length) ? 'primary' : 'secondary'"></ion-icon>
                <ion-label :color="routerStore.isSelected(i + classicCounters.length) ? 'primary' : 'light'">{{ p.title }}</ion-label>
              </ion-item>
            </ion-menu-toggle>
          </ion-list>
          <ion-menu-toggle :auto-hide="false" :key="9999">
              <ion-item
                @click="routerStore.selectedIndex = 9999"
                router-direction="root"
                :router-link="'/games'"
                lines="none"
                :detail="false"
                class="hydrated"
                :class="{ selected: routerStore.isSelected(9999) }"
              >
                <ion-icon aria-hidden="true" slot="start" :icon="albumsOutline" :color="routerStore.isSelected(9999) ? 'primary' : 'secondary'"></ion-icon>
                <ion-label :color="routerStore.isSelected(9999) ? 'primary' : 'light'">Parties sauvegardées</ion-label>
              </ion-item>
            </ion-menu-toggle>
        </ion-content>
      </ion-menu>
      <ion-router-outlet id="main-content"></ion-router-outlet>
    </ion-split-pane>
  </ion-app>
</template>

<script setup lang="ts">
import {
  IonApp,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonMenu,
  IonMenuToggle,
  IonNote,
  IonRouterOutlet,
  IonSplitPane,
  IonText
} from '@ionic/vue';
import { onBeforeUnmount, onMounted } from 'vue';
import { App } from '@capacitor/app';
import type { PluginListenerHandle } from '@capacitor/core';
import { usePlayersStore } from '@/stores/usePlayersStore';
import { getLatestActiveGame } from '@/db/GameRepository';
import { albumsOutline } from 'ionicons/icons';
import { useRouterStore } from './stores/useRouterStore';

const classicCounters = [
  {
    title: 'Incrémental',
    url: '/incremental-counter',
    icon: '/assets/icons/incremental-counter.svg'
  },
  {
    title: 'Libre',
    url: '/free-counter',
    icon: '/assets/icons/free-counter.svg'
  },
];

const specificCounters = [
  {
    title: 'Tarot',
    url: '/tarot-counter',
    icon: '/assets/icons/tarot-counter.svg'
  },
];

const playersStore = usePlayersStore();
const routerStore = useRouterStore();

let appStateListener: PluginListenerHandle | null = null;

const flushSave = () => {
    if (!playersStore.currentGameId) return;
    void playersStore.persistNow('active');
};

const handleVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
        flushSave();
    }
};

onMounted(async () => {
  if (!playersStore.currentGameId) {
    const latest = await getLatestActiveGame();
    if (latest) {
      await playersStore.loadGame(latest.id);
      await routerStore.switchMenu(latest.mode);
    }
  }

  appStateListener = await App.addListener('appStateChange', ({ isActive }) => {
      if (!isActive) {
          flushSave();
      }
  });

  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('pagehide', flushSave);
});

onBeforeUnmount(() => {
    void appStateListener?.remove();
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('pagehide', flushSave);
});
</script>

<style scoped>
ion-menu.md ion-content {
  --padding-start: 8px;
  --padding-end: 8px;
  --padding-top: 20px;
  --padding-bottom: 20px;
}

ion-menu.md ion-list {
  padding: 20px 0;
}

ion-menu.md ion-note {
  margin-bottom: 30px;
}

ion-menu.md ion-list-header,
ion-menu.md ion-note {
  padding-left: 10px;
}

ion-menu.md ion-list#classic-list,
ion-menu.md ion-list#specific-list {
  border-bottom: 1px solid var(--ion-background-color-step-150, #d7d8da);
}

ion-menu.md ion-list#classic-list ion-list-header,
ion-menu.md ion-list#specific-list ion-list-header {
  font-size: 22px;
  font-weight: 600;

  min-height: 20px;
}

ion-menu.md ion-item {
  --padding-start: 10px;
  --padding-end: 10px;
  border-radius: 4px;
}

ion-menu.md ion-item.selected {
  --background: rgba(var(--ion-color-primary-rgb), 0.14);
}

ion-menu.md ion-item.selected ion-icon {
  color: var(--ion-color-primary);
}

ion-menu.md ion-item ion-icon {
  color: #616e7e;
}

ion-menu.md ion-item ion-label {
  font-weight: 500;
}

ion-menu.ios ion-content {
  --padding-bottom: 20px;
}

ion-menu.ios ion-list {
  padding: 20px 0 0 0;
}

ion-menu.ios ion-note {
  line-height: 24px;
  margin-bottom: 20px;
}

ion-menu.ios ion-item {
  --padding-start: 16px;
  --padding-end: 16px;
  --min-height: 50px;
}

ion-menu.ios ion-item.selected ion-icon {
  color: var(--ion-color-primary);
}

ion-menu.ios ion-item ion-icon {
  font-size: 24px;
  color: #73849a;
}

ion-menu.ios ion-list-header,
ion-menu.ios ion-note {
  padding-left: 16px;
  padding-right: 16px;
}

ion-menu.ios ion-note {
  margin-bottom: 8px;
}

ion-note {
  display: inline-block;
  font-size: 16px;

  color: var(--ion-color-medium-shade);
}

ion-item.selected {
  --color: var(--ion-color-primary);
}
</style>
