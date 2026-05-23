import type { RouteRecordRaw } from 'vue-router';

import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'ion:settings-outline',
      order: 9997,
      title: $t('system.title'),
    },
    name: 'System',
    path: '/system',
    children: [
      {
        path: '/system/user',
        name: 'SystemUser',
        meta: {
          icon: 'mdi:account-supervisor',
          title: $t('system.user.title'),
        },
        component: () => import('#/views/system/user/list.vue'),
      },
      {
        path: '/system/role',
        name: 'SystemRole',
        meta: {
          icon: 'mdi:account-group',
          title: $t('system.role.title'),
        },
        component: () => import('#/views/system/role/list.vue'),
      },
      {
        path: '/system/menu',
        name: 'SystemMenu',
        meta: {
          icon: 'mdi:menu',
          title: $t('system.menu.title'),
        },
        component: () => import('#/views/system/menu/list.vue'),
      },
      {
        path: '/system/dept',
        name: 'SystemDept',
        meta: {
          icon: 'charm:organisation',
          title: $t('system.dept.title'),
        },
        component: () => import('#/views/system/dept/list.vue'),
      },
    ],
  },
  {
    path: '/log',
    name: 'Log',
    meta: {
      icon: 'mdi:file-document-multiple-outline',
      order: 9998,
      title: $t('system.log.title'),
    },
    redirect: '/log/login',
    children: [
      {
        path: '/log/login',
        name: 'LoginLog',
        meta: {
          icon: 'mdi:login',
          title: $t('system.log.login'),
        },
        component: () => import('#/views/log/login/list.vue'),
      },
      {
        path: '/log/operation',
        name: 'OperationLog',
        meta: {
          icon: 'mdi:history',
          title: $t('system.log.operation'),
        },
        component: () => import('#/views/log/operation/list.vue'),
      },
    ],
  },
];

export default routes;
