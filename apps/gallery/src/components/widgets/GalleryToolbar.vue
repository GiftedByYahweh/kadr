<script setup lang="ts">
import { formatPrice } from '@kadr/shared';
import { AppToggleTabs } from '@kadr/ui';
import { computed } from 'vue';
import { GalleryFilter, useGallery } from '../../composables/useGallery.ts';

const { filter, media, summary } = useGallery();

const filters = computed(() => [
  { value: GalleryFilter.ALL, label: 'Усі', count: String(media.value.length) },
  {
    value: GalleryFilter.LIKED,
    label: 'Обрані',
    count: `${String(summary.value?.selectedCount ?? 0)} / ${String(summary.value?.includedCount ?? 0)}`,
    icon: 'icon--heart-filled',
  },
]);

const extraHint = computed(() => {
  if (!summary.value?.extraCount) return '';
  const { extraCount, extraPrice } = summary.value;
  return `+${String(extraCount)} фото понад пакет × ${formatPrice(extraPrice)}`;
});
</script>

<template>
  <header class="toolbar">
    <div class="toolbar__content">
      <AppToggleTabs v-model="filter" label="Фільтр фото" :items="filters" />
      <span
        v-if="summary?.extraCount"
        class="toolbar__extra"
        :title="extraHint"
      >
        +{{ formatPrice(summary.extraTotal) }}
      </span>
      <button
        type="button"
        class="btn btn--neutral toolbar__download"
        aria-label="Завантажити всі фото"
      >
        <span class="icon icon--s icon--download" />
        <span class="toolbar__download-label">Завантажити</span>
      </button>
    </div>
  </header>
</template>

<style scoped>
.toolbar {
  position: sticky;
  top: 0;
  z-index: var(--z-header);
  border-bottom: 1px solid var(--color-border);
  backdrop-filter: blur(10px);
  background: var(--color-header-blur);
}

.toolbar__content {
  max-width: calc(var(--content-max-width-wide) + 2 * var(--page-padding));
  margin: 0 auto;
  padding: 0 var(--page-padding);
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.toolbar__content :deep(.toggle-tabs__item) {
  min-height: calc(var(--control-height) + var(--space-4));
}

.toolbar__extra {
  font-size: var(--font-size-s);
  font-weight: 600;
  color: var(--color-accent);
  white-space: nowrap;
}

.toolbar__download {
  margin-left: auto;
}

@media (max-width: 800px) {
  .toolbar__content {
    padding: 0 var(--space-2);
    gap: var(--space-1);
  }

  .toolbar__content :deep(.toggle-tabs__item:has(.icon) .toggle-tabs__label) {
    display: none;
  }

  .toolbar__download-label {
    display: none;
  }

  .toolbar__download {
    width: var(--control-height);
    height: var(--control-height);
    padding: 0;
    border-color: transparent;
  }
}
</style>
