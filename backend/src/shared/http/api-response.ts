
export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
  meta?: {
    pagination?: PaginationMeta;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export function createSuccessResponse<T>(
  data: T,
  message = "Request successful",
): ApiSuccessResponse<T> {
  return {
    success: true,
    message,
    data,
  };
}

export function createPaginatedResponse<T>(
  data: T[],
  pagination: {
    page: number;
    limit: number;
    total: number;
  },
  message = "Data retrieved successfully",
): ApiSuccessResponse<T[]> {
  const totalPages = Math.ceil(
    pagination.total / pagination.limit,
  );

  return {
    success: true,
    message,
    data,
    meta: {
      pagination: {
        ...pagination,
        totalPages,
        hasNextPage: pagination.page < totalPages,
        hasPreviousPage: pagination.page > 1,
      },
    },
  };
}
