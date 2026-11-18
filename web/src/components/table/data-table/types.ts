import type { ColumnDef, RowData } from '@tanstack/react-table';
import type { DataTableFeatures } from './features.ts';

/** 行标识，也是勾选键 */
export type DataTableRowKey = string | number;

/** 行勾选值 */
export type DataTableSelection = Set<DataTableRowKey>;

/** 分页对象（只读展示；翻页通过回调交给父组件） */
export interface DataTablePagination {
  total: number;
  pageSize: number;
  currentPage: number;
  pageSizes?: number[];
}

/** 基础表格：表体加分页 */
export interface DataTableProps<T extends RowData> {
  columns: Array<ColumnDef<DataTableFeatures, T, any>>;
  data: T[];
  rowKey: keyof T | ((row: T) => string | number);
  'aria-label': string;
  className?: string;
  /** 表体撑满固定高度的父级；默认表体限高并在内部滚动 */
  fill?: boolean;
  loading?: boolean;
  pagination?: DataTablePagination | null;
  selectionMode?: 'none' | 'single' | 'multiple';
  selectedKeys?: DataTableSelection;
  onSelectionChange?: (keys: DataTableSelection) => void;
  onPageCurrentChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
}

/** 分页接口响应 */
export interface PageResult<T> {
  list: T[];
  total: number;
  pageNo?: number;
  pageSize?: number;
}

/** 表格请求选项 */
export interface FetchTableDataOptions {
  /** 为 true 时不切换加载状态 */
  silent?: boolean;
}

/** {@link usePaginationState} 返回的分页表格状态 */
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
