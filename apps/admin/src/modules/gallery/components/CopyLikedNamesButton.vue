<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { LIKED_NAMES_SEPARATOR } from '@/modules/gallery/domain/gallery-media.ts';
import { galleriesService } from '@/modules/gallery/services/galleries.service.ts';
import { useCopyText } from '@/shared/composables/useCopyText.ts';

const { galleryId } = defineProps<{ galleryId: string }>();

const emit = defineEmits<{ error: [message: string] }>();

const loading = ref(false);
const { copied, error, copy } = useCopyText();

const label = computed(() =>
  copied.value ? 'Скопійовано' : 'Скопіювати імена',
);

watch(error, (message) => {
  if (message) emit('error', message);
});

async function copyNames() {
  loading.value = true;
  try {
    const names = await galleriesService.likedMediaNames(galleryId);
    await copy(names.join(LIKED_NAMES_SEPARATOR));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    emit('error', message);
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <button
    type="button"
    class="btn copy-liked-names"
    :class="{ 'btn--done': copied }"
    :disabled="loading"
    @click="copyNames"
  >
    <span class="icon icon--s" :class="copied ? 'icon--check' : 'icon--copy'" />
    {{ label }}
  </button>
</template>

<style scoped>
.copy-liked-names {
  margin-bottom: var(--space-2);
}
</style>
