<script lang="ts" setup>
import type { SystemRoleApi } from '#/api/system/role';
import type { SystemUserApi } from '#/api/system/user';

import { computed, ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { useVbenForm } from '#/adapter/form';
import { getDeptList } from '#/api/system/dept';
import { createUser, updateUser } from '#/api/system/user';
import { getRoleList } from '#/api/system/role';
import { $t } from '#/locales';

import { useFormSchema } from '../data';

const emit = defineEmits(['success']);

const formData = ref<SystemUserApi.SystemUser>();
const roleOptions = ref<Array<{ label: string; value: number | string }>>([]);
const deptOptions = ref<Array<{ label: string; value: number | string }>>([]);

function normalizeList<T = any>(input: any): T[] {
  if (Array.isArray(input)) {
    return input as T[];
  }
  if (Array.isArray(input?.options)) {
    return input.options as T[];
  }
  if (Array.isArray(input?.records)) {
    return input.records as T[];
  }
  if (Array.isArray(input?.items)) {
    return input.items as T[];
  }
  if (Array.isArray(input?.data?.options)) {
    return input.data.options as T[];
  }
  if (Array.isArray(input?.data?.items)) {
    return input.data.items as T[];
  }
  if (Array.isArray(input?.data?.records)) {
    return input.data.records as T[];
  }
  if (Array.isArray(input?.data)) {
    return input.data as T[];
  }
  return [];
}

async function loadSimpleOptions() {
  const [roleResult, deptResult] = await Promise.allSettled([
    getRoleList({ simple: true }),
    getDeptList({ simple: true }),
  ]);

  const roles = roleResult.status === 'fulfilled' ? roleResult.value : [];
  const depts = deptResult.status === 'fulfilled' ? deptResult.value : [];

  roleOptions.value = normalizeList<SystemRoleApi.SystemRole>(roles)
    .map((item: any) => ({
      label: item?.name ?? item?.roleName ?? item?.label ?? '',
      value: item?.id ?? item?.roleId ?? item?.value,
    }))
    .filter((item) => !!item.label && item.value !== undefined);
  deptOptions.value = normalizeList(depts)
    .map((item: any) => ({
      label: item?.name ?? item?.deptName ?? item?.label ?? '',
      value: item?.id ?? item?.deptId ?? item?.value,
    }))
    .filter((item) => !!item.label && item.value !== undefined);

  formApi.updateSchema([
    {
      fieldName: 'roleIds',
      componentProps: {
        allowClear: true,
        class: 'w-full',
        mode: 'multiple',
        options: roleOptions.value,
      },
    },
    {
      fieldName: 'deptId',
      componentProps: {
        allowClear: true,
        class: 'w-full',
        options: deptOptions.value,
      },
    },
  ]);
}

const [Form, formApi] = useVbenForm({
  commonConfig: {
    colon: true,
    formItemClass: 'col-span-2 md:col-span-1',
  },
  schema: useFormSchema(() => roleOptions.value, () => deptOptions.value),
  showDefaultActions: false,
  wrapperClass: 'grid-cols-2 gap-x-4',
});

const [Drawer, drawerApi] = useVbenDrawer({
  async onConfirm() {
    const { valid } = await formApi.validate();
    if (!valid) {
      return;
    }
    drawerApi.lock();
    const values = await formApi.getValues<
      Omit<SystemUserApi.SystemUser, 'id'> & { confirmPassword?: string }
    >();
    delete values.confirmPassword;
    try {
      await (formData.value?.id
        ? updateUser(formData.value.id, values)
        : createUser(values));
      emit('success');
      drawerApi.close();
    } finally {
      drawerApi.unlock();
    }
  },
  async onOpenChange(isOpen) {
    if (!isOpen) {
      return;
    }
    await loadSimpleOptions();
    const data = drawerApi.getData<SystemUserApi.SystemUser>();
    formApi.resetForm();
    if (data) {
      formData.value = data;
      formApi.setValues({
        ...data,
        password: undefined,
      });
      return;
    }
    formData.value = undefined;
  },
});

const getDrawerTitle = computed(() =>
  formData.value?.id
    ? $t('ui.actionTitle.edit', [$t('system.user.name')])
    : $t('ui.actionTitle.create', [$t('system.user.name')]),
);
</script>

<template>
  <Drawer class="w-full max-w-[960px]" :title="getDrawerTitle">
    <Form class="mx-4" />
  </Drawer>
</template>
