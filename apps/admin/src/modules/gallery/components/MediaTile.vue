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

const emit = defineEmits<{ error: [message: string]; open: [] }>();

const isPending = computed(() => isPendingMedia(media));
</script>

<template>
  <article class="card" :title="media.originalName">
    <header class="card__header">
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
        <span
          v-if="media.hasComments"
          class="icon-circle"
          role="img"
          aria-label="Є коментарі клієнта"
          title="Є коментарі клієнта"
        >
          <span class="icon icon--s icon--comment" />
        </span>
      </div>
      <MediaActionsMenu
        :gallery-id="galleryId"
        :media="media"
        @error="emit('error', $event)"
      />
    </header>

    <button
      v-if="media.originalUrl"
      type="button"
      class="card__frame media-tile__open"
      :data-viewer-id="media.id"
      :aria-label="`Відкрити ${media.originalName}`"
      @click="emit('open')"
    >
      <PhotoCard
        v-if="media.previewUrl"
        :src="media.previewUrl"
        :alt="media.originalName"
        shape="portrait"
      />
    </button>
    <div v-else class="card__frame">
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
.media-tile__open {
  display: block;
  width: 100%;
  padding: 0;
  border: none;
  cursor: zoom-in;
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

.media-tile__placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--color-text-secondary);
}
</style>
