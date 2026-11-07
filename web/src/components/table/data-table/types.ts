import type { ColumnDef, RowData } from '@tanstack/react-table';
import type { DataTableFeatures } from './features.ts';

/** Row id / selection key */
export type DataTableRowKey = string | number;

/** Row selection value */
export type DataTableSelection = Set<DataTableRowKey>;

/** Pagination object (read-only display; page changes go to the parent via callback) */
export interface DataTablePagination {
  total: number;
  pageSize: number;
  currentPage: number;
  pageSizes?: number[];
}

/** L0 table: body + pagination */
export interface DataTableProps<T extends RowData> {
  columns: Array<ColumnDef<DataTableFeatures, T, any>>;
  data: T[];
  rowKey: keyof T | ((row: T) => string | number);
  'aria-label': string;
  className?: string;
  /** Body fills a fixed-height parent; by default the body is capped and scrolls internally */
  fill?: boolean;
  loading?: boolean;
  pagination?: DataTablePagination | null;
  selectionMode?: 'none' | 'single' | 'multiple';
  selectedKeys?: DataTableSelection;
  onSelectionChange?: (keys: DataTableSelection) => void;
  onPageCurrentChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
}

/** Paginated API response */
export interface PageResult<T> {
  list: T[];
  total: number;
  pageNo?: number;
  pageSize?: number;
}

/** Table fetch options */
export interface FetchTableDataOptions {
  /** When true, do not toggle loading */
  silent?: boolean;
}

/** Paginated table state returned by {@link usePaginationState} */
export interface PaginationTableState<T> {
  loading: boolean;
  tableData: T[];
  selectedKeys: DataTableSelection;
  pagination: DataTablePagination;
  fetchTableData: (options?: FetchTableDataOptions) => Promise<void>;
  handlePageSizeChange: (size: number) => Promise<void>;
  handlePageCurrentChange: (page: number) => Promise<void>;
  handleSelectionChange: (keys: DataTableSelection) => void;
}
