<script setup lang="ts">
import { computed } from 'vue';
import UploadProgress from './UploadProgress.vue';
import { useMediaUpload } from '@/shared/composables/useMediaUpload.ts';
import { UploadStatus } from '@/shared/domain/media-upload.ts';

const emit = defineEmits<{ open: [] }>();

const upload = useMediaUpload();

const failedCount = computed(
  () =>
    upload.items.value.filter((item) => item.status === UploadStatus.FAILED)
      .length,
);
</script>

<template>
  <aside
    v-if="upload.items.value.length > 0"
    class="upload-panel"
    aria-label="Завантаження"
    aria-live="polite"
  >
    <button type="button" class="upload-panel__open" @click="emit('open')">
      <UploadProgress :summary="upload.summary.value" />
      <span v-if="failedCount > 0" class="upload-panel__failed">
        Помилок: {{ failedCount }}
      </span>
    </button>
    <button
      v-if="upload.summary.value.isFinished"
      type="button"
      class="icon-button upload-panel__close"
      aria-label="Закрити"
      @click="upload.clear()"
    >
      <span class="icon icon--s icon--close" />
    </button>
  </aside>
</template>

<style scoped>
.upload-panel {
  position: fixed;
  right: var(--space-5);
  bottom: var(--space-5);
  z-index: var(--z-floating);
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  width: var(--panel-width);
  max-width: calc(100vw - var(--space-5) * 2);
  padding: var(--space-3) var(--space-2) var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  background: var(--color-bg);
}

.upload-panel__open {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;
  padding: 0;
  border: none;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.upload-panel__failed {
  font-size: var(--font-size-s);
  color: var(--color-danger);
}
</style>
