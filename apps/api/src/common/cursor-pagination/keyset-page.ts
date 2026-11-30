import type { CursorPageDto } from '@kadr/shared';

export interface KeysetPage<T> {
  items: T[];
  hasMore: boolean;
}

export interface ToDtoInput<Row, Item> {
  page: KeysetPage<Row>;
  items: Item[];
  total: number | null;
  encodeCursor: (row: Row) => string;
}

export const keysetPage = {
  fetchLimit(limit: number): number {
    return limit + 1;
  },

  of<T>(rows: T[], limit: number): KeysetPage<T> {
    return {
      items: rows.slice(0, limit),
      hasMore: rows.length > limit,
    };
  },

  toDto<Row, Item>(input: ToDtoInput<Row, Item>): CursorPageDto<Item> {
    const last = input.page.items.at(-1);
    const nextCursor =
      input.page.hasMore && last ? input.encodeCursor(last) : null;
    return {
      items: input.items,
      pagination: { nextCursor, total: input.total },
    };
  },
};
