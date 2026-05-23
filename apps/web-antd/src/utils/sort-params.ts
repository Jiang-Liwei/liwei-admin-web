type GridSortItem = {
  field?: string;
  order?: null | string;
  property?: string;
};

function normalizeSortOrder(order?: null | string) {
  if (!order) {
    return undefined;
  }
  const lowerOrder = order.toLowerCase();
  if (lowerOrder === 'asc' || lowerOrder === 'ascend') {
    return 'asc';
  }
  if (lowerOrder === 'desc' || lowerOrder === 'descend') {
    return 'desc';
  }
  return undefined;
}

function withSortParams(
  params: Record<string, any>,
  sorts?: GridSortItem[],
  fieldMapping: Record<string, string> = {},
) {
  const [firstSort] = Array.isArray(sorts) ? sorts : [];
  if (!firstSort) {
    return params;
  }

  const sortOrder = normalizeSortOrder(firstSort.order);
  if (!sortOrder) {
    return params;
  }

  const sortField = firstSort.field ?? firstSort.property;
  if (!sortField) {
    return params;
  }

  return {
    ...params,
    sortField: fieldMapping[sortField] ?? sortField,
    sortOrder,
  };
}

export { withSortParams };
