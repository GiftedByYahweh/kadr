<script setup lang="ts">
import { AppEmptyState } from '@kadr/ui';
import { computed, ref, toRef } from 'vue';
import MediaTile from './MediaTile.vue';
import { useGalleryMedia } from '@/modules/gallery/composables/useGalleryQueries.ts';

const props = defineProps<{ galleryId: string; emptyText: string }>();

const list = useGalleryMedia(toRef(props, 'galleryId'));
const actionError = ref('');

const media = computed(() => {
  const pages = list.data.value?.pages ?? [];
  return pages.flatMap((page) => page.items);
});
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
    <p v-if="actionError" class="notice notice--danger" role="alert">
      {{ actionError }}
    </p>
    <div class="media-grid__tiles">
      <MediaTile
        v-for="item in media"
        :key="item.id"
        :gallery-id="galleryId"
        :media="item"
        @error="actionError = $event"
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
  </div>
</template>

<style scoped>
.media-grid {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.media-grid__tiles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(225px, 1fr));
  gap: var(--space-3);
}

.media-grid__more {
  align-self: center;
}
</style>
