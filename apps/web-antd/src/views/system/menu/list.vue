<script lang="ts" setup>
import type {
  OnActionClickParams,
  VxeTableGridOptions,
} from '#/adapter/vxe-table';

import { computed, ref } from 'vue';

import { Page, useVbenDrawer } from '@vben/common-ui';
import { IconifyIcon, Plus } from '@vben/icons';
import { $t } from '@vben/locales';

import { Badge, Button, InputNumber, Modal, Tag, message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  deleteMenu,
  getMenuList,
  SystemMenuApi,
  updateMenuSort,
  updateMenuStatus,
} from '#/api/system/menu';

import { useColumns } from './data';
import Form from './modules/form.vue';

const [FormDrawer, formDrawerApi] = useVbenDrawer({
  connectedComponent: Form,
  destroyOnClose: true,
});
const selectedRows = ref<SystemMenuApi.SystemMenu[]>([]);
const sortDraftMap = ref<Record<string, null | number | string | undefined>>({});
const hasSelectedRows = computed(() => selectedRows.value.length > 0);

const [Grid, gridApi] = useVbenVxeGrid({
  gridEvents: {
    checkboxAll: syncSelectedRows,
    checkboxChange: syncSelectedRows,
  },
  gridOptions: {
    checkboxConfig: {
      highlight: true,
    },
    columns: useColumns(onActionClick, onStatusChange),
    height: 'auto',
    keepSource: true,
    pagerConfig: {
      enabled: false,
    },
    proxyConfig: {
      ajax: {
        query: async () => {
          return await getMenuList();
        },
      },
    },
    rowConfig: {
      keyField: 'id',
    },
    toolbarConfig: {
      custom: true,
      export: false,
      refresh: true,
      zoom: true,
    },
    treeConfig: {
      parentField: 'pid',
      rowField: 'id',
      transform: false,
    },
  } as VxeTableGridOptions,
});

function onActionClick({
  code,
  row,
}: OnActionClickParams<SystemMenuApi.SystemMenu>) {
  switch (code) {
    case 'append': {
      onAppend(row);
      break;
    }
    case 'delete': {
      onDelete(row);
      break;
    }
    case 'edit': {
      onEdit(row);
      break;
    }
    default: {
      break;
    }
  }
}

function onRefresh() {
  selectedRows.value = [];
  gridApi.query();
}

function confirm(content: string, title: string) {
  return new Promise((resolve, reject) => {
    Modal.confirm({
      content,
      onCancel() {
        reject(new Error('cancelled'));
      },
      onOk() {
        resolve(true);
      },
      title,
    });
  });
}

function onEdit(row: SystemMenuApi.SystemMenu) {
  formDrawerApi.setData(row).open();
}

function onCreate() {
  formDrawerApi.setData({}).open();
}

function onAppend(row: SystemMenuApi.SystemMenu) {
  formDrawerApi.setData({ pid: row.id }).open();
}

function onDelete(row: SystemMenuApi.SystemMenu) {
  const hideLoading = message.loading({
    content: $t('ui.actionMessage.deleting', [row.name]),
    duration: 0,
    key: 'action_process_msg',
  });
  deleteMenu(row.id)
    .then(() => {
      message.success({
        content: $t('ui.actionMessage.deleteSuccess', [row.name]),
        key: 'action_process_msg',
      });
      onRefresh();
    })
    .catch(() => {
      hideLoading();
    });
}

async function onStatusChange(
  newStatus: number,
  row: SystemMenuApi.SystemMenu,
) {
  const status: Record<string, string> = {
    0: $t('common.disabled'),
    1: $t('common.enabled'),
  };
  try {
    await confirm(
      `${$t('system.menu.name')} ${row.name} -> ${status[newStatus.toString()]}`,
      $t('system.menu.status'),
    );
    await updateMenuStatus(row.id, newStatus as 0 | 1);
    return true;
  } catch {
    return false;
  }
}

function getSortValue(row: SystemMenuApi.SystemMenu) {
  const cacheKey = String(row.id);
  if (Object.hasOwn(sortDraftMap.value, cacheKey)) {
    const value = sortDraftMap.value[cacheKey];
    return value === null ? undefined : value;
  }
  return Number(row.sort ?? 0);
}

function onSortInputChange(
  row: SystemMenuApi.SystemMenu,
  nextValue: null | number | string,
) {
  sortDraftMap.value[String(row.id)] = nextValue;
}

async function onSortBlur(row: SystemMenuApi.SystemMenu) {
  const cacheKey = String(row.id);
  const nextValue = sortDraftMap.value[cacheKey];
  const sort = Number(nextValue ?? 0);
  const prevSort = Number(row.sort ?? 0);
  if (Number.isNaN(sort) || sort === prevSort) {
    row.sort = prevSort;
    delete sortDraftMap.value[cacheKey];
    return;
  }
  try {
    await updateMenuSort(row.id, sort);
    row.sort = sort;
    delete sortDraftMap.value[cacheKey];
    message.success($t('ui.actionMessage.operationSuccess'));
    onRefresh();
  } catch {
    row.sort = prevSort;
    sortDraftMap.value[cacheKey] = prevSort;
  }
}

function syncSelectedRows() {
  selectedRows.value = gridApi.grid?.getCheckboxRecords?.() ?? [];
}

async function onBatchDelete() {
  syncSelectedRows();
  if (!hasSelectedRows.value) {
    message.warning($t('system.menu.batchDeleteEmpty'));
    return;
  }

  const targetRows = [...selectedRows.value];
  try {
    await confirm(
      $t('system.menu.batchDeleteConfirm', [targetRows.length]),
      $t('ui.actionTitle.delete', [$t('system.menu.name')]),
    );
  } catch {
    return;
  }

  const hideLoading = message.loading({
    content: $t('system.menu.batchDeleteLoading', [targetRows.length]),
    duration: 0,
    key: 'action_process_msg',
  });
  try {
    await deleteMenu(targetRows.map((row) => row.id));
    message.success({
      content: $t('system.menu.batchDeleteSuccess', [targetRows.length]),
      key: 'action_process_msg',
    });
    await gridApi.grid?.clearCheckboxRow?.();
    selectedRows.value = [];
    onRefresh();
  } finally {
    hideLoading();
  }
}

</script>

<template>
  <Page auto-content-height>
    <FormDrawer @success="onRefresh" />
    <Grid>
      <template #toolbar-tools>
        <Button
          class="mr-2"
          danger
          :disabled="!hasSelectedRows"
          @click="onBatchDelete"
        >
          {{ $t('system.menu.batchDelete') }}
          <template v-if="hasSelectedRows">
            ({{ selectedRows.length }})
          </template>
        </Button>
        <Button type="primary" @click="onCreate">
          <Plus class="size-5" />
          {{ $t('ui.actionTitle.create', [$t('system.menu.name')]) }}
        </Button>
      </template>
      <template #title="{ row }">
        <div class="flex w-full items-center gap-1">
          <div class="size-5 shrink-0">
            <IconifyIcon
              v-if="row.type === 'button'"
              icon="carbon:security"
              class="size-full"
            />
            <IconifyIcon
              v-else-if="row.meta?.icon"
              :icon="row.meta?.icon || 'carbon:circle-dash'"
              class="size-full"
            />
          </div>
          <span class="min-w-0 flex-auto">{{ $t(row.meta?.title) }}</span>
          <Tag
            v-if="row.meta?.badgeType === 'normal' && row.meta?.badge"
            class="menu-badge-tag"
            color="magenta"
          >
            {{ row.meta.badge }}
          </Tag>
          <Badge
            v-else-if="row.meta?.badgeType === 'dot'"
            dot
            status="error"
          >
            <span class="menu-badge-dot-anchor" />
          </Badge>
        </div>
      </template>
      <template #sort="{ row }">
        <InputNumber
          :min="0"
          :precision="0"
          :value="getSortValue(row)"
          class="w-24"
          @blur="() => onSortBlur(row)"
          @change="(value) => onSortInputChange(row, value)"
        />
      </template>
    </Grid>
  </Page>
</template>

<style lang="scss" scoped>
.menu-badge-tag {
  margin-inline-start: auto;
  flex: none;
  border-radius: 999px;
  font-weight: 600;
  line-height: 1;
}

.menu-badge-dot-anchor {
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-inline-start: auto;
}
</style>
