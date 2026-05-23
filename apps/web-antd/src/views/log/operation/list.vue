<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SystemLogApi } from '#/api/system/log';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Button, Modal } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getOperationLogList } from '#/api/system/log';
import { $t } from '#/locales';
import { withRangeTimeParams } from '#/utils/date-time-range';
import { withSortParams } from '#/utils/sort-params';

import { useColumns, useGridFormSchema } from './data';

const operationContentOpen = ref(false);
const operationContentText = ref('');

function formatOperationContent(content: unknown) {
  if (content === null || content === undefined || content === '') {
    return $t('system.log.operationContentEmpty');
  }

  if (typeof content === 'string') {
    try {
      return JSON.stringify(JSON.parse(content), null, 2);
    } catch {
      return content;
    }
  }

  try {
    return JSON.stringify(content, null, 2);
  } catch {
    return String(content);
  }
}

function onViewOperationContent(content: unknown) {
  operationContentText.value = formatOperationContent(content);
  operationContentOpen.value = true;
}

function getOperationContent(row: SystemLogApi.OperationLog) {
  return row.operationContent ?? row.operation_content;
}

const [Grid, gridApi] = useVbenVxeGrid({
  formOptions: {
    schema: useGridFormSchema(),
    submitOnChange: true,
  },
  gridOptions: {
    columns: useColumns(),
    height: 'auto',
    keepSource: true,
    proxyConfig: {
      ajax: {
        query: async ({ page, sorts }, formValues) => {
          const currentSorts =
            sorts?.length ? sorts : (gridApi.grid?.getSortColumns?.() ?? []);
          return await getOperationLogList(
            withSortParams(
              withRangeTimeParams(
                {
                  page: page.currentPage,
                  pageSize: page.pageSize,
                  ...formValues,
                },
                {
                  endField: 'operationTimeEnd',
                  rangeField: 'operationTime',
                  startField: 'operationTimeStart',
                },
              ),
              currentSorts,
              {
                operation_time: 'operationTime',
              },
            ),
          );
        },
      },
      sort: true,
    },
    rowConfig: {
      keyField: 'id',
    },
    toolbarConfig: {
      custom: false,
      export: false,
      refresh: true,
      search: true,
      zoom: true,
    },
    sortConfig: {
      multiple: false,
      remote: true,
    },
  } as VxeTableGridOptions<SystemLogApi.OperationLog>,
});
</script>

<template>
  <Page auto-content-height>
    <Grid :table-title="$t('system.log.operation')">
      <template #operationContent="{ row }">
        <Button type="link" size="small" @click="onViewOperationContent(getOperationContent(row))">
          {{ $t('system.log.viewOperationContent') }}
        </Button>
      </template>
    </Grid>
    <Modal
      v-model:open="operationContentOpen"
      :title="$t('system.log.operationContent')"
      :footer="null"
      width="720px"
    >
      <pre class="operation-content-pre">{{ operationContentText }}</pre>
    </Modal>
  </Page>
</template>

<style lang="scss" scoped>
.operation-content-pre {
  margin: 0;
  max-height: 60vh;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
