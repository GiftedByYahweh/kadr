<script setup lang="ts">
import type { AdminGalleryDto } from '@kadr/shared';
import { AppAlertDialog, AppDropdownMenu, AppTabs } from '@kadr/ui';
import { computed, ref } from 'vue';
import DeleteGalleryDialog from './DeleteGalleryDialog.vue';
import GalleryFormDialog from './GalleryFormDialog.vue';
import GalleryHeader from './GalleryHeader.vue';
import GallerySummary from './GallerySummary.vue';
import CopyLikedNamesButton from './CopyLikedNamesButton.vue';
import MediaGrid from './MediaGrid.vue';
import {
  GALLERY_ACTIONS,
  GalleryAction,
} from '@/modules/gallery/domain/gallery-actions.ts';
import { accessText } from '@/modules/gallery/domain/gallery-display.ts';
import { useCopyText } from '@/shared/composables/useCopyText.ts';
import { useGalleryUpload } from '@/modules/gallery/composables/useGalleryUpload.ts';
import UploadDialog from '@/shared/components/UploadDialog.vue';
import UploadPanel from '@/shared/components/UploadPanel.vue';
import { useFileDrop } from '@/shared/composables/useFileDrop.ts';
import { useMediaUpload } from '@/shared/composables/useMediaUpload.ts';
import { useGalleryMutation } from '@/modules/gallery/composables/useGalleryQueries.ts';
import { galleriesService } from '@/modules/gallery/services/galleries.service.ts';

const MediaFilter = {
  ALL: 'all',
  LIKED: 'liked',
} as const;

const MEDIA_FILTERS = [
  { value: MediaFilter.ALL, label: 'Усі', count: null },
  { value: MediaFilter.LIKED, label: 'Обрані', count: null },
];

const { gallery } = defineProps<{ gallery: AdminGalleryDto }>();

const filter = ref<(typeof MediaFilter)[keyof typeof MediaFilter]>(
  MediaFilter.ALL,
);
const settingsOpen = ref(false);
const regenerateOpen = ref(false);
const deleteOpen = ref(false);
const uploadOpen = ref(false);
const upload = useMediaUpload();
const galleryUpload = useGalleryUpload();
const uploadDestination = computed(() => galleryUpload(gallery.id));
const pageDrop = useFileDrop((files) => {
  void upload.enqueue(uploadDestination.value, files);
  uploadOpen.value = true;
});

const { copied, error: copyError, copy } = useCopyText();
const trash = useGalleryMutation(galleriesService.trash);
const regenerate = useGalleryMutation(galleriesService.regenerateShareToken);

const meta = computed(() => accessText(gallery, new Date()));
const copyLabel = computed(() =>
  copied.value ? 'Посилання скопійовано' : 'Скопіювати посилання',
);
const emptyText = computed(() =>
  filter.value === MediaFilter.LIKED
    ? 'Клієнт ще нічого не обрав'
    : 'Фото ще не завантажені',
);
const namesError = ref('');
const actionError = computed(
  () =>
    trash.error.value?.message ??
    regenerate.error.value?.message ??
    (copyError.value || namesError.value),
);

function onAction(action: GalleryAction) {
  if (action === GalleryAction.SETTINGS) settingsOpen.value = true;
  if (action === GalleryAction.OPEN_AS_CLIENT) {
    window.open(gallery.shareUrl, '_blank', 'noopener');
  }
  if (action === GalleryAction.REGENERATE_LINK) regenerateOpen.value = true;
  if (action === GalleryAction.TRASH) trash.mutate(gallery.id);
  if (action === GalleryAction.DELETE) deleteOpen.value = true;
}

function confirmRegenerate() {
  regenerate.mutate(gallery.id, {
    onSettled: () => {
      regenerateOpen.value = false;
    },
  });
}
</script>

<template>
  <div
    class="active-gallery"
    @dragenter="pageDrop.onDragEnter"
    @dragover="pageDrop.onDragOver"
    @dragleave="pageDrop.onDragLeave"
    @drop="pageDrop.onDrop"
  >
    <div v-if="pageDrop.isOver.value" class="active-gallery__drop">
      <span class="icon icon--image" />
      Відпустіть, щоб додати фото
    </div>
    <GalleryHeader :title="gallery.title" :meta="meta">
      <button
        type="button"
        class="btn btn--icon"
        aria-label="Додати файли"
        title="Додати файли"
        @click="uploadOpen = true"
      >
        <span class="icon icon--s icon--plus" />
      </button>
      <button
        type="button"
        class="btn btn--icon"
        :class="{ 'btn--done': copied }"
        :aria-label="copyLabel"
        :title="copyLabel"
        @click="copy(gallery.shareUrl)"
      >
        <span class="icon icon--s icon--link" />
      </button>
      <AppDropdownMenu
        label="Налаштування галереї"
        icon="icon--sliders"
        :items="GALLERY_ACTIONS"
        @select="onAction"
      />
    </GalleryHeader>

    <p v-if="actionError" class="notice notice--danger" role="alert">
      {{ actionError }}
    </p>

    <GallerySummary :gallery="gallery" />

    <AppTabs
      v-model="filter"
      class="tabs--fill"
      label="Фільтр медіа"
      :items="MEDIA_FILTERS"
    >
      <template #aside>
        <CopyLikedNamesButton
          v-if="filter === MediaFilter.LIKED && gallery.likedCount > 0"
          :gallery-id="gallery.id"
          @error="namesError = $event"
        />
      </template>
      <MediaGrid
        :gallery-id="gallery.id"
        :liked="filter === MediaFilter.LIKED"
        :empty-text="emptyText"
      />
    </AppTabs>

    <GalleryFormDialog
      v-if="settingsOpen"
      :gallery="gallery"
      @close="settingsOpen = false"
    />
    <AppAlertDialog
      v-if="regenerateOpen"
      title="Перегенерувати посилання?"
      description="Старе посилання одразу перестане працювати. Вибір і коментарі клієнта збережуться."
      confirm-label="Перегенерувати"
      :pending="regenerate.isPending.value"
      @confirm="confirmRegenerate"
      @close="regenerateOpen = false"
    />
    <UploadDialog
      :open="uploadOpen"
      :destination="uploadDestination"
      @close="uploadOpen = false"
    />
    <UploadPanel v-if="!uploadOpen" @open="uploadOpen = true" />
    <DeleteGalleryDialog
      v-if="deleteOpen"
      :gallery="gallery"
      @close="deleteOpen = false"
    />
  </div>
</template>

<style scoped>
.active-gallery {
  position: relative;
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: var(--space-5);
  min-height: 0;
}

.active-gallery__drop {
  position: absolute;
  inset: calc(var(--space-3) * -1);
  z-index: var(--z-floating);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  border: 2px dashed var(--color-accent);
  border-radius: var(--radius);
  background: var(--color-accent-soft);
  color: var(--color-accent);
  font-weight: 600;
  pointer-events: none;
}
</style>
