import { z } from 'zod';

export interface CursorPaginationOptions {
  defaultLimit: number;
  maxLimit: number;
}

export const cursorPaginationQuerySchema = (options: CursorPaginationOptions) =>
  z.object({
    limit: z.coerce
      .number()
      .int()
      .min(1)
      .max(options.maxLimit)
      .default(options.defaultLimit),
    cursor: z.string().min(1).optional(),
  });

export interface CursorPaginationMetadataDto {
  nextCursor: string | null;
  total: number | null;
}

export interface CursorPageDto<T> {
  items: T[];
  pagination: CursorPaginationMetadataDto;
}
