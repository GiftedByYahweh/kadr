<script setup lang="ts">
import { IMAGE_CONTENT_TYPES } from '@kadr/shared';
import { ref } from 'vue';
import { useFileDrop } from '@/shared/composables/useFileDrop.ts';

const ACCEPTED_TYPES = IMAGE_CONTENT_TYPES.join(',');

const emit = defineEmits<{ files: [files: File[]] }>();

const fileInput = ref<HTMLInputElement | null>(null);
const drop = useFileDrop((files) => {
  emit('files', files);
});

function onPicked(event: Event) {
  const input = event.target as HTMLInputElement;
  const files = Array.from(input.files ?? []);
  input.value = '';
  if (files.length > 0) emit('files', files);
}
</script>

<template>
  <div
    class="upload-dropzone"
    :class="{ 'upload-dropzone--over': drop.isOver.value }"
    @dragenter="drop.onDragEnter"
    @dragover="drop.onDragOver"
    @dragleave="drop.onDragLeave"
    @drop="drop.onDrop"
  >
    <span class="icon icon--image" />
    <p>
      Перетягніть фото сюди або
      <button
        type="button"
        class="upload-dropzone__pick"
        @click="fileInput?.click()"
      >
        виберіть файли
      </button>
    </p>
    <span class="upload-dropzone__hint text-secondary">
      JPEG, PNG або WebP, до 50 МБ
    </span>
    <input
      ref="fileInput"
      type="file"
      multiple
      :accept="ACCEPTED_TYPES"
      hidden
      @change="onPicked"
    />
  </div>
</template>

<style scoped>
.upload-dropzone {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-6) var(--space-4);
  border: 1px dashed var(--color-border);
  border-radius: var(--radius);
  text-align: center;
  transition:
    border-color var(--duration-base) var(--ease),
    background var(--duration-base) var(--ease);
}

.upload-dropzone--over {
  border-color: var(--color-accent);
  background: var(--color-accent-soft);
}

.upload-dropzone__pick {
  padding: 0;
  border: none;
  background: none;
  color: var(--color-accent);
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
}

.upload-dropzone__hint {
  font-size: var(--font-size-s);
}
</style>
