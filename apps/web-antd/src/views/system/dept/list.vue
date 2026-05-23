<script lang="ts" setup>
import type {
  OnActionClickParams,
  VxeTableGridOptions,
} from '#/adapter/vxe-table';
import type { SystemDeptApi } from '#/api/system/dept';

import { computed, ref } from 'vue';

import { Page, useVbenModal } from '@vben/common-ui';
import { Plus } from '@vben/icons';

import { Button, Modal, message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  deleteDept,
  getDeptList,
  updateDeptStatus,
} from '#/api/system/dept';
import { $t } from '#/locales';
import { withRangeTimeParams } from '#/utils/date-time-range';
import { withSortParams } from '#/utils/sort-params';

import { useColumns, useGridFormSchema } from './data';
import Form from './modules/form.vue';

const [FormModal, formModalApi] = useVbenModal({
  connectedComponent: Form,
  destroyOnClose: true,
});
const selectedRows = ref<SystemDeptApi.SystemDept[]>([]);
const hasSelectedRows = computed(() => selectedRows.value.length > 0);

function onEdit(row: SystemDeptApi.SystemDept) {
  formModalApi.setData(row).open();
}

function onAppend(row: SystemDeptApi.SystemDept) {
  formModalApi.setData({ pid: row.id }).open();
}

function onCreate() {
  formModalApi.setData(null).open();
}

function onDelete(row: SystemDeptApi.SystemDept) {
  const hideLoading = message.loading({
    content: $t('ui.actionMessage.deleting', [row.name]),
    duration: 0,
    key: 'action_process_msg',
  });
  deleteDept(row.id)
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

function onActionClick({
  code,
  row,
}: OnActionClickParams<SystemDeptApi.SystemDept>) {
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
  }
}

function syncSelectedRows() {
  selectedRows.value = gridApi.grid?.getCheckboxRecords?.() ?? [];
}

async function onBatchDelete() {
  syncSelectedRows();
  if (!hasSelectedRows.value) {
    message.warning($t('system.dept.batchDeleteEmpty'));
    return;
  }

  const targetRows = [...selectedRows.value];
  try {
    await confirm(
      $t('system.dept.batchDeleteConfirm', [targetRows.length]),
      $t('ui.actionTitle.delete', [$t('system.dept.name')]),
    );
  } catch {
    return;
  }

  const hideLoading = message.loading({
    content: $t('system.dept.batchDeleteLoading', [targetRows.length]),
    duration: 0,
    key: 'action_process_msg',
  });
  try {
    await deleteDept(targetRows.map((row) => row.id));
    message.success({
      content: $t('system.dept.batchDeleteSuccess', [targetRows.length]),
      key: 'action_process_msg',
    });
    await gridApi.grid?.clearCheckboxRow?.();
    selectedRows.value = [];
    onRefresh();
  } finally {
    hideLoading();
  }
}

const [Grid, gridApi] = useVbenVxeGrid({
  gridEvents: {
    checkboxAll: syncSelectedRows,
    checkboxChange: syncSelectedRows,
  },
  formOptions: {
    schema: useGridFormSchema(),
    submitOnChange: true,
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
        query: async ({ sorts }, formValues) => {
          const currentSorts =
            sorts?.length ? sorts : (gridApi.grid?.getSortColumns?.() ?? []);
          return await getDeptList(
            withSortParams(
              withRangeTimeParams({
                ...formValues,
              }),
              currentSorts,
            ),
          );
        },
      },
      sort: true,
    },
    sortConfig: {
      multiple: false,
      remote: true,
    },
    toolbarConfig: {
      custom: true,
      export: false,
      refresh: true,
      search: true,
      zoom: true,
    },
    treeConfig: {
      parentField: 'pid',
      rowField: 'id',
      transform: false,
    },
  } as VxeTableGridOptions,
});

function onRefresh() {
  selectedRows.value = [];
  gridApi.query();
}

async function onStatusChange(
  newStatus: number,
  row: SystemDeptApi.SystemDept,
) {
  const status: Record<string, string> = {
    0: $t('common.disabled'),
    1: $t('common.enabled'),
  };
  try {
    await confirm(
      `${$t('system.dept.deptName')} ${row.name} -> ${status[newStatus.toString()]}`,
      $t('system.dept.status'),
    );
    await updateDeptStatus(row.id, newStatus as 0 | 1);
    return true;
  } catch {
    return false;
  }
}
</script>

<template>
  <Page auto-content-height>
    <FormModal @success="onRefresh" />
    <Grid :table-title="$t('system.dept.list')">
      <template #toolbar-tools>
        <Button
          class="mr-2"
          danger
          :disabled="!hasSelectedRows"
          @click="onBatchDelete"
        >
          {{ $t('system.dept.batchDelete') }}
          <template v-if="hasSelectedRows">
            ({{ selectedRows.length }})
          </template>
        </Button>
        <Button type="primary" @click="onCreate">
          <Plus class="size-5" />
          {{ $t('ui.actionTitle.create', [$t('system.dept.name')]) }}
        </Button>
      </template>
    </Grid>
  </Page>
</template>
