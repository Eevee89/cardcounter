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
                @click="selectedIndex = i"
                router-direction="root"
                :router-link="p.url"
                lines="none"
                :detail="false"
                class="hydrated"
                :class="{ selected: selectedIndex === i }"
              >
                <ion-icon aria-hidden="true" slot="start" :src="p.icon" :color="selectedIndex === i ? 'primary' : 'secondary'"></ion-icon>
                <ion-label :color="selectedIndex === i ? 'primary' : 'light'">{{ p.title }}</ion-label>
              </ion-item>
            </ion-menu-toggle>
          </ion-list>
          <ion-list id="specific-list">
            <ion-list-header><ion-text color="light">Compteurs spécifiques</ion-text></ion-list-header>
            <ion-note></ion-note>

            <ion-menu-toggle :auto-hide="false" v-for="(p, i) in specificCounters" :key="i+classicCounters.length">
              <ion-item
                @click="selectedIndex = i+classicCounters.length"
                router-direction="root"
                :router-link="p.url"
                lines="none"
                :detail="false"
                class="hydrated"
                :class="{ selected: selectedIndex === i+classicCounters.length }"
              >
                <ion-icon aria-hidden="true" slot="start" :src="p.icon" :color="selectedIndex === i+classicCounters.length ? 'primary' : 'secondary'"></ion-icon>
                <ion-label :color="selectedIndex === i+classicCounters.length ? 'primary' : 'light'">{{ p.title }}</ion-label>
              </ion-item>
            </ion-menu-toggle>
          </ion-list>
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
import { ref } from 'vue';

const selectedIndex = ref(0);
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

ion-menu.md ion-list#classic-list {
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
