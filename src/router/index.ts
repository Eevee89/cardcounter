import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';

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
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
