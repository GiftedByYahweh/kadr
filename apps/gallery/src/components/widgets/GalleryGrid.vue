<script setup lang="ts">
import { AppEmptyState, LikeButton, PhotoCard } from '@kadr/ui';
import { useGallery } from '../../composables/useGallery.ts';
import { useViewer } from '../../composables/useViewer.ts';

const { visibleMedia, actionError, toggleLike } = useGallery();
const { open } = useViewer();
</script>

<template>
  <div class="gallery-grid">
    <p v-if="actionError" class="notice notice--danger" role="alert">
      {{ actionError }}
    </p>
    <ul v-if="visibleMedia.length" class="grid">
      <li
        v-for="item in visibleMedia"
        :key="item.id"
        class="grid__item motion-reveal-on-scroll"
        :data-viewer-id="item.id"
        :style="{ '--ratio': item.width / item.height }"
      >
        <PhotoCard
          :src="item.previewUrl"
          :alt="item.originalName"
          :ratio="item.width / item.height"
          @click="open(item.id)"
        >
          <span
            v-if="item.comments.length"
            class="icon-button"
            :aria-label="`Коментарів: ${item.comments.length}`"
          >
            <span class="icon icon--comment" />
            <span class="icon-button__badge">{{ item.comments.length }}</span>
          </span>
          <LikeButton
            :liked="item.likedAt !== null"
            @toggle="toggleLike(item.id)"
          />
        </PhotoCard>
      </li>
    </ul>
    <AppEmptyState
      v-else
      icon="icon--heart"
      title="Ще нічого не обрано"
      text="Натисніть на сердечко на фото, щоб додати його до вибору"
    />
  </div>
</template>

<style scoped>
.gallery-grid {
  display: grid;
  gap: var(--space-4);
}

.gallery-grid {
  display: grid;
  gap: var(--space-4);
}

.grid {
  display: flex;
  flex-wrap: wrap;
  gap: var(--grid-gap-dense);
}

.grid::after {
  content: '';
  flex-grow: 1000000;
}

.grid__item {
  flex: calc(var(--ratio) * 100) 1 calc(var(--ratio) * var(--photo-row-height));
}

.grid__item :deep(.photo-card__frame) {
  cursor: zoom-in;
}
</style>
