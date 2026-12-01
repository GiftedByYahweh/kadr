import type { AdminGalleryMediaDto, CursorPageDto } from '@kadr/shared';

export const DropSide = {
  BEFORE: 'before',
  AFTER: 'after',
} as const;

export type DropSide = (typeof DropSide)[keyof typeof DropSide];

export interface MediaMove {
  afterId: string | null;
  orderedIds: string[];
}

export interface MoveRequest {
  ids: string[];
  draggedId: string;
  targetId: string;
  side: DropSide;
}

export function planMove(request: MoveRequest): MediaMove | null {
  const { ids, draggedId, targetId, side } = request;
  if (draggedId === targetId) return null;
  const remaining = ids.filter((id) => id !== draggedId);
  const targetIndex = remaining.indexOf(targetId);
  if (targetIndex === -1) return null;
  const insertAt = side === DropSide.BEFORE ? targetIndex : targetIndex + 1;
  const orderedIds = remaining.toSpliced(insertAt, 0, draggedId);
  const unchanged = orderedIds.every((id, index) => id === ids[index]);
  if (unchanged) return null;
  const afterId = insertAt === 0 ? null : (remaining[insertAt - 1] ?? null);
  return { afterId, orderedIds };
}

export function reorderPages(
  pages: CursorPageDto<AdminGalleryMediaDto>[],
  orderedIds: string[],
): CursorPageDto<AdminGalleryMediaDto>[] {
  const byId = new Map<string, AdminGalleryMediaDto>();
  for (const page of pages) {
    for (const item of page.items) byId.set(item.id, item);
  }
  let offset = 0;
  return pages.map((page) => {
    const ids = orderedIds.slice(offset, offset + page.items.length);
    offset += page.items.length;
    const items: AdminGalleryMediaDto[] = [];
    for (const id of ids) {
      const item = byId.get(id);
      if (item) items.push(item);
    }
    return { items, pagination: page.pagination };
  });
}

export function dropSide(event: DragEvent, element: HTMLElement): DropSide {
  const box = element.getBoundingClientRect();
  const middle = box.left + box.width / 2;
  return event.clientX < middle ? DropSide.BEFORE : DropSide.AFTER;
}
