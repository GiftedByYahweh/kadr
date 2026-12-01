<script setup lang="ts">
import type { AdminGalleryMediaDto } from '@kadr/shared';
import { AppDropdownMenu } from '@kadr/ui';
import { computed, ref, watch } from 'vue';
import DeleteMediaDialog from './DeleteMediaDialog.vue';
import { useMediaActions } from '@/modules/gallery/composables/useMediaActions.ts';
import {
  MediaAction,
  mediaActions,
} from '@/modules/gallery/domain/media-actions.ts';

const { galleryId, media } = defineProps<{
  galleryId: string;
  media: AdminGalleryMediaDto;
}>();

const emit = defineEmits<{ error: [message: string] }>();

const deleteOpen = ref(false);
const actions = useMediaActions(() => galleryId);

const items = computed(() => mediaActions(media));
const triggerIcon = computed(() =>
  actions.copied.value ? 'icon--check' : 'icon--more-vertical',
);

watch(actions.error, (message) => {
  if (message) emit('error', message);
});

function onAction(action: MediaAction) {
  if (action === MediaAction.SET_COVER) actions.setCover(media);
  if (action === MediaAction.COPY_NAME) void actions.copyName(media);
  if (action === MediaAction.DOWNLOAD) void actions.download(media);
  if (action === MediaAction.DELETE) deleteOpen.value = true;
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
  <DeleteMediaDialog
    v-if="deleteOpen"
    :gallery-id="galleryId"
    :media="media"
    @error="emit('error', $event)"
    @close="deleteOpen = false"
  />
</template>
