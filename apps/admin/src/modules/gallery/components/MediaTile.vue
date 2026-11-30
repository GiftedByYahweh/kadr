<script setup lang="ts">
import type { AdminGalleryMediaDto } from '@kadr/shared';
import { PhotoCard } from '@kadr/ui';
import { computed } from 'vue';
import MediaActionsMenu from './MediaActionsMenu.vue';
import { isPendingMedia } from '@/modules/gallery/domain/gallery-media.ts';

const { galleryId, media } = defineProps<{
  galleryId: string;
  media: AdminGalleryMediaDto;
}>();

const emit = defineEmits<{ error: [message: string] }>();

const isPending = computed(() => isPendingMedia(media));
</script>

<template>
  <article class="media-tile" :title="media.originalName">
    <header class="media-tile__header">
      <div class="media-tile__marks">
        <span
          v-if="media.isCover"
          class="icon-circle media-tile__cover"
          role="img"
          aria-label="Обкладинка"
        >
          <span class="icon icon--s icon--star-filled" />
        </span>
        <span
          v-if="media.likedAt"
          class="icon-circle media-tile__liked"
          role="img"
          aria-label="Обрано клієнтом"
        >
          <span class="icon icon--s icon--heart-filled" />
        </span>
      </div>
      <MediaActionsMenu
        :gallery-id="galleryId"
        :media="media"
        @error="emit('error', $event)"
      />
    </header>

    <div class="media-tile__frame">
      <PhotoCard
        v-if="media.previewUrl"
        :src="media.previewUrl"
        :alt="media.originalName"
        shape="portrait"
      />
      <div v-else class="media-tile__placeholder">
        <span
          v-if="isPending"
          class="spinner"
          role="img"
          aria-label="Обробка"
        />
      </div>
    </div>
  </article>
</template>

<style scoped>
.media-tile {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-bg);
}

.media-tile__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: var(--space-1);
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface);
}

.media-tile__marks {
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

.media-tile__cover {
  color: var(--color-cover);
}

.media-tile__liked {
  color: var(--color-accent);
}

.media-tile__frame {
  aspect-ratio: 3 / 4;
  background: var(--color-muted);
}

.media-tile__placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--color-text-secondary);
}
</style>
