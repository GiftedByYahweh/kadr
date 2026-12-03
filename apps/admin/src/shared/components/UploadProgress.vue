<script setup lang="ts">
import { computed } from 'vue';
import type { UploadSummary } from '@/shared/domain/media-upload.ts';

const { summary } = defineProps<{ summary: UploadSummary }>();

const title = computed(() => {
  const count = `${String(summary.done)} з ${String(summary.total)}`;
  return summary.isFinished ? `Завантажено ${count}` : `Завантаження ${count}`;
});
</script>

<template>
  <div class="upload-progress">
    <span class="upload-progress__title">{{ title }}</span>
    <div
      class="upload-progress__bar"
      role="progressbar"
      :aria-valuenow="summary.percent"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <div
        class="upload-progress__fill"
        :style="{ width: `${String(summary.percent)}%` }"
      />
    </div>
  </div>
</template>

<style scoped>
.upload-progress {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.upload-progress__title {
  font-weight: 600;
}

.upload-progress__bar {
  height: var(--space-1);
  overflow: hidden;
  border-radius: var(--radius);
  background: var(--color-muted);
}

.upload-progress__fill {
  height: 100%;
  background: var(--color-accent);
  transition: width var(--duration-base) var(--ease-out);
}
</style>
