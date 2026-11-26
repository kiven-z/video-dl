interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

interface ApiPageQuery {
  pageIndex: number;
  pageSize: number;
}

export type { ApiResponse, ApiPageQuery };
