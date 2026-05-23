import type { RouteRecordRaw } from 'vue-router';

import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    path: '/403',
    name: 'Fallback403',
    meta: {
      hideInMenu: true,
      icon: 'mdi:close-circle-outline',
      order: 9999,
      title: '403',
    },
    component: () => import('#/views/_core/fallback/forbidden.vue'),
  },
  {
    path: '/404',
    name: 'Fallback404',
    meta: {
      hideInMenu: true,
      icon: 'mdi:file-question-outline',
      order: 10_000,
      title: '404',
    },
    component: () => import('#/views/_core/fallback/not-found.vue'),
  },
  {
    path: '/500',
    name: 'Fallback500',
    meta: {
      hideInMenu: true,
      icon: 'mdi:alert-outline',
      order: 10_001,
      title: '500',
    },
    component: () => import('#/views/_core/fallback/internal-error.vue'),
  },
  {
    path: '/offline',
    name: 'FallbackOffline',
    meta: {
      hideInMenu: true,
      icon: 'mdi:wifi-off',
      order: 10_002,
      title: $t('ui.fallback.offline'),
    },
    component: () => import('#/views/_core/fallback/offline.vue'),
  },
];

export default routes;
