<script lang="ts" setup>
import type { VxeTableGridOptions } from '#/adapter/vxe-table';
import type { SystemLogApi } from '#/api/system/log';

import { Page } from '@vben/common-ui';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { getLoginLogList } from '#/api/system/log';
import { $t } from '#/locales';
import { withRangeTimeParams } from '#/utils/date-time-range';
import { withSortParams } from '#/utils/sort-params';

import { useColumns, useGridFormSchema } from './data';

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
          return await getLoginLogList(
            withSortParams(
              withRangeTimeParams(
                {
                  page: page.currentPage,
                  pageSize: page.pageSize,
                  ...formValues,
                },
                {
                  endField: 'loginTimeEnd',
                  rangeField: 'loginTime',
                  startField: 'loginTimeStart',
                },
              ),
              currentSorts,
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
  } as VxeTableGridOptions<SystemLogApi.LoginLog>,
});
</script>

<template>
  <Page auto-content-height>
    <Grid :table-title="$t('system.log.login')" />
  </Page>
</template>
