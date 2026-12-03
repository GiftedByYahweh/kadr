<script setup lang="ts">
import type { AdminGalleryMediaDto } from '@kadr/shared';
import { AppAlertDialog } from '@kadr/ui';
import { useGalleryMutation } from '@/modules/gallery/composables/useGalleryQueries.ts';
import { galleriesService } from '@/modules/gallery/services/galleries.service.ts';

const { galleryId, media } = defineProps<{
  galleryId: string;
  media: AdminGalleryMediaDto;
}>();

const emit = defineEmits<{ error: [message: string]; close: [] }>();

const deleteMedia = useGalleryMutation(galleriesService.deleteMedia);

function confirm() {
  deleteMedia.mutate(
    { galleryId, mediaIds: [media.id] },
    {
      onError: (err) => {
        emit('error', err.message);
      },
      onSettled: () => {
        emit('close');
      },
    },
  );
}
</script>

<template>
  <AppAlertDialog
    title="Видалити фото?"
    :description="`${media.originalName} буде видалено назавжди, разом з вибором і коментарями клієнта.`"
    confirm-label="Видалити"
    danger
    :pending="deleteMedia.isPending.value"
    @confirm="confirm"
    @close="emit('close')"
  />
</template>
