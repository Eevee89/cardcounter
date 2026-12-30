import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { GameMode } from '@/types/GameMode';

const routes: RouteRecordRaw[] = [
  {
    path: '',
    redirect: '/incremental-counter',
  },
  {
    path: '/incremental-counter',
    component: () => import('../views/classic/IncrementalCounter.vue'),
  },
  {
    path: '/free-counter',
    component: () => import('../views/classic/FreeCounter.vue'),
  },
  {
    path: '/chart',
    component: () => import('../views/ChartPage.vue'),
  },
  {
    path: '/games',
    name: 'Parties sauvegardées',
    component: () => import('@/views/GamesPage.vue'),
  }
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;

export const getMenuUrl = (menu: GameMode | 'games'): string => {
  switch (menu) {
    case ('incremental'): return '/incremental-counter';
    case ('free'): return '/free-counter';
    case ('tarot'): return '';
    case ('games'): return '/games';
    default: return '';
  }
}