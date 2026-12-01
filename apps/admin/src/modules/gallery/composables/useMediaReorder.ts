import type { AdminGalleryMediaDto, CursorPageDto } from '@kadr/shared';
import {
  useMutation,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/vue-query';
import { ref, type Ref } from 'vue';
import { galleryQueryKeys } from '@/modules/gallery/composables/useGalleryQueries.ts';
import {
  dropSide,
  planMove,
  reorderPages,
  type DropSide,
  type MediaMove,
} from '@/modules/gallery/domain/media-order.ts';
import { galleriesService } from '@/modules/gallery/services/galleries.service.ts';

type MediaPages = InfiniteData<
  CursorPageDto<AdminGalleryMediaDto>,
  string | null
>;

export interface DropTarget {
  id: string;
  side: DropSide;
}

function useMoveMedia(galleryId: Ref<string>) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: galleriesService.moveMedia,
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: galleryQueryKeys.all,
      });
    },
  });

  function commit(plan: MediaMove, mediaId: string) {
    const key = galleryQueryKeys.media(galleryId.value, false);
    queryClient.setQueryData<MediaPages>(key, (data) => {
      if (!data) return data;
      return { ...data, pages: reorderPages(data.pages, plan.orderedIds) };
    });
    mutation.mutate({
      galleryId: galleryId.value,
      mediaId,
      afterMediaId: plan.afterId,
    });
  }

  return { error: mutation.error, commit };
}

export function useMediaReorder(
  galleryId: Ref<string>,
  media: Ref<AdminGalleryMediaDto[]>,
) {
  const draggedId = ref<string | null>(null);
  const target = ref<DropTarget | null>(null);
  const move = useMoveMedia(galleryId);

  function onDragStart(event: DragEvent, id: string) {
    draggedId.value = id;
    event.dataTransfer?.setData('text/plain', id);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
  }

  function onDragOver(event: DragEvent, id: string) {
    if (draggedId.value === null) return;
    event.preventDefault();
    const element = event.currentTarget as HTMLElement;
    target.value = { id, side: dropSide(event, element) };
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    const dragged = draggedId.value;
    const drop = target.value;
    onDragEnd();
    if (dragged === null || drop === null) return;
    const plan = planMove({
      ids: media.value.map((item) => item.id),
      draggedId: dragged,
      targetId: drop.id,
      side: drop.side,
    });
    if (plan !== null) move.commit(plan, dragged);
  }

  function onDragEnd() {
    draggedId.value = null;
    target.value = null;
  }

  return {
    draggedId,
    target,
    error: move.error,
    onDragStart,
    onDragOver,
    onDrop,
    onDragEnd,
  };
}
