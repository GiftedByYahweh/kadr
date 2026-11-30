<script setup lang="ts">
import type { AdminGalleryMediaDto } from '@kadr/shared';
import { AppAlertDialog, AppDropdownMenu } from '@kadr/ui';
import { computed, ref, watch } from 'vue';
import {
  MediaAction,
  mediaActions,
} from '@/modules/gallery/domain/media-actions.ts';
import { useGalleryMutation } from '@/modules/gallery/composables/useGalleryQueries.ts';
import { galleriesService } from '@/modules/gallery/services/galleries.service.ts';
import { useCopyText } from '@/shared/composables/useCopyText.ts';

const { galleryId, media } = defineProps<{
  galleryId: string;
  media: AdminGalleryMediaDto;
}>();

const emit = defineEmits<{ error: [message: string] }>();

const deleteOpen = ref(false);
const setCover = useGalleryMutation(galleriesService.setCover);
const deleteMedia = useGalleryMutation(galleriesService.deleteMedia);
const { copied, error: copyError, copy } = useCopyText();

const items = computed(() => mediaActions(media));
const triggerIcon = computed(() =>
  copied.value ? 'icon--check' : 'icon--more-vertical',
);
const failure = computed(
  () =>
    setCover.error.value?.message ??
    deleteMedia.error.value?.message ??
    copyError.value,
);

watch(failure, (message) => {
  if (message) emit('error', message);
});

async function download() {
  try {
    const url = await galleriesService.mediaOriginalUrl({
      galleryId,
      mediaId: media.id,
    });
    window.location.assign(url);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    emit('error', message);
  }
}

function onAction(action: MediaAction) {
  if (action === MediaAction.SET_COVER) {
    setCover.mutate({ galleryId, mediaId: media.id });
  }
  if (action === MediaAction.COPY_NAME) void copy(media.originalName);
  if (action === MediaAction.DOWNLOAD) void download();
  if (action === MediaAction.DELETE) deleteOpen.value = true;
}

function confirmDelete() {
  deleteMedia.mutate(
    { galleryId, mediaIds: [media.id] },
    {
      onSettled: () => {
        deleteOpen.value = false;
      },
    },
  );
}
</script>

<template>
  <AppDropdownMenu
    label="Дії з фото"
    :icon="triggerIcon"
    trigger-class="icon-button icon-circle"
    :items="items"
    @select="onAction"
  />
  <AppAlertDialog
    v-if="deleteOpen"
    title="Видалити фото?"
    :description="`${media.originalName} буде видалено назавжди, разом з вибором і коментарями клієнта.`"
    confirm-label="Видалити"
    danger
    :pending="deleteMedia.isPending.value"
    @confirm="confirmDelete"
    @close="deleteOpen = false"
  />
</template>
