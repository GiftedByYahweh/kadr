<script setup lang="ts">
import type { AdminGalleryMediaDto } from '@kadr/shared';
import { AppEmptyState } from '@kadr/ui';
import { computed, ref, toRef } from 'vue';
import DeleteMediaDialog from './DeleteMediaDialog.vue';
import MediaTile from './MediaTile.vue';
import MediaViewer from './MediaViewer.vue';
import { useGalleryMedia } from '@/modules/gallery/composables/useGalleryQueries.ts';
import { useMediaReorder } from '@/modules/gallery/composables/useMediaReorder.ts';
import { DropSide } from '@/modules/gallery/domain/media-order.ts';

const props = defineProps<{
  galleryId: string;
  liked: boolean;
  emptyText: string;
}>();

const list = useGalleryMedia(toRef(props, 'galleryId'), toRef(props, 'liked'));
const actionError = ref('');
const viewerMediaId = ref<string | null>(null);
const deleteTarget = ref<AdminGalleryMediaDto | null>(null);

const media = computed(() => {
  const pages = list.data.value?.pages ?? [];
  return pages.flatMap((page) => page.items);
});
const reorder = useMediaReorder(toRef(props, 'galleryId'), media);
const failure = computed(
  () => actionError.value || (reorder.error.value?.message ?? ''),
);

function dropClass(id: string) {
  const target = reorder.target.value;
  return {
    'media-grid__item--dragging': reorder.draggedId.value === id,
    'media-grid__item--drop-before':
      target?.id === id && target.side === DropSide.BEFORE,
    'media-grid__item--drop-after':
      target?.id === id && target.side === DropSide.AFTER,
  };
}

function deleteFromViewer(item: AdminGalleryMediaDto) {
  viewerMediaId.value = null;
  deleteTarget.value = item;
}
</script>

<template>
  <p v-if="list.isError.value" class="notice notice--danger" role="alert">
    {{ list.error.value?.message }}
  </p>

  <AppEmptyState
    v-else-if="list.isSuccess.value && media.length === 0"
    icon="icon--image"
    :title="emptyText"
  />

  <div v-else class="media-grid">
    <p v-if="failure" class="notice notice--danger" role="alert">
      {{ failure }}
    </p>
    <div class="card-grid">
      <MediaTile
        v-for="item in media"
        :key="item.id"
        :gallery-id="galleryId"
        :media="item"
        :draggable="!liked"
        :class="dropClass(item.id)"
        @dragstart="reorder.onDragStart($event, item.id)"
        @dragover="reorder.onDragOver($event, item.id)"
        @drop="reorder.onDrop($event)"
        @dragend="reorder.onDragEnd()"
        @error="actionError = $event"
        @open="viewerMediaId = item.id"
      />
    </div>
    <button
      v-if="list.hasNextPage.value"
      type="button"
      class="btn media-grid__more"
      :disabled="list.isFetchingNextPage.value"
      @click="list.fetchNextPage()"
    >
      Показати ще
    </button>
    <MediaViewer
      v-if="viewerMediaId !== null"
      :gallery-id="galleryId"
      :media="media"
      :start-id="viewerMediaId"
      @error="actionError = $event"
      @delete="deleteFromViewer"
      @close="viewerMediaId = null"
    />
    <DeleteMediaDialog
      v-if="deleteTarget"
      :gallery-id="galleryId"
      :media="deleteTarget"
      @error="actionError = $event"
      @close="deleteTarget = null"
    />
  </div>
</template>

<style scoped>
.media-grid {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.media-grid__more {
  align-self: center;
}

.media-grid__item--dragging {
  opacity: var(--disabled-dim);
}

.media-grid__item--drop-before {
  box-shadow: calc(var(--space-1) * -1) 0 0 var(--color-accent);
}

.media-grid__item--drop-after {
  box-shadow: var(--space-1) 0 0 var(--color-accent);
}
</style>
