<script setup lang="ts">
import { AppDialog } from '@kadr/ui';
import UploadDropzone from './UploadDropzone.vue';
import UploadProgress from './UploadProgress.vue';
import { useMediaUpload } from '@/shared/composables/useMediaUpload.ts';
import {
  uploadPercent,
  UploadStatus,
  type UploadDestination,
} from '@/shared/domain/media-upload.ts';

const { open, destination } = defineProps<{
  open: boolean;
  destination: UploadDestination;
}>();

const emit = defineEmits<{ close: [] }>();

const upload = useMediaUpload();

function onFiles(files: File[]) {
  void upload.enqueue(destination, files);
}
</script>

<template>
  <AppDialog :open="open" title="Додати фото" @close="emit('close')">
    <UploadDropzone @files="onFiles" />

    <template v-if="upload.items.value.length > 0">
      <UploadProgress :summary="upload.summary.value" />
      <ul class="upload-files">
        <li
          v-for="item in upload.items.value"
          :key="item.key"
          class="upload-files__item"
        >
          <span class="upload-files__name">{{ item.name }}</span>
          <span
            v-if="item.status === UploadStatus.DONE"
            class="icon icon--s icon--check upload-files__done"
            role="img"
            aria-label="Завантажено"
          />
          <span
            v-else-if="item.status === UploadStatus.FAILED"
            class="upload-files__error"
          >
            {{ item.error }}
          </span>
          <span v-else class="upload-files__percent text-secondary">
            {{ uploadPercent(item) }}%
          </span>
        </li>
      </ul>
    </template>

    <template #actions>
      <button type="button" class="btn" @click="emit('close')">Готово</button>
    </template>
  </AppDialog>
</template>

<style scoped>
.upload-files {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  max-height: 240px;
  overflow-y: auto;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--font-size-s);
}

.upload-files__item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  column-gap: var(--space-3);
}

.upload-files__name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.upload-files__done {
  color: var(--color-success-text);
}

.upload-files__error {
  flex-basis: 100%;
  color: var(--color-danger);
}
</style>
