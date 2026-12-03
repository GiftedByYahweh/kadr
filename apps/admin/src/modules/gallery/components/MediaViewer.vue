<script setup lang="ts">
import {
  GALLERY_COMMENT_MAX_LENGTH,
  MediaStatus,
  type AdminGalleryMediaDto,
} from '@kadr/shared';
import { CommentsPanel, PhotoViewer } from '@kadr/ui';
import { computed, ref, toRef, watch } from 'vue';
import { useMediaComments } from '@/modules/gallery/composables/useGalleryQueries.ts';
import { useMediaActions } from '@/modules/gallery/composables/useMediaActions.ts';
import { viewerItem } from '@/modules/gallery/domain/gallery-media.ts';

const props = defineProps<{
  galleryId: string;
  media: AdminGalleryMediaDto[];
  startId: string;
}>();

const emit = defineEmits<{
  error: [message: string];
  delete: [media: AdminGalleryMediaDto];
  close: [];
}>();

const viewable = props.media.filter((item) => item.originalUrl !== null);
const items = viewable.map(viewerItem);
const startIndex = Math.max(
  viewable.findIndex((item) => item.id === props.startId),
  0,
);

const index = ref<number | null>(startIndex);
const commentsOpen = ref(false);
const actions = useMediaActions(() => props.galleryId);

const current = computed(() => {
  const id = index.value === null ? null : viewable[index.value]?.id;
  return props.media.find((item) => item.id === id) ?? null;
});
const canSetCover = computed(
  () =>
    current.value !== null &&
    !current.value.isCover &&
    current.value.status !== MediaStatus.UPLOADING,
);
const commentsMediaId = computed(() =>
  current.value?.hasComments === true ? current.value.id : null,
);
const comments = useMediaComments(toRef(props, 'galleryId'), commentsMediaId);
const commentsCount = computed(() =>
  commentsMediaId.value === null ? 0 : (comments.data.value?.length ?? 0),
);

watch(actions.error, (message) => {
  if (message) emit('error', message);
});

function requestDelete(media: AdminGalleryMediaDto) {
  emit('delete', media);
}
</script>

<template>
  <PhotoViewer
    :items="items"
    :index="index"
    :panel-open="commentsOpen"
    @change="index = $event"
    @close="emit('close')"
  >
    <template v-if="current" #actions>
      <button
        type="button"
        class="btn btn--icon"
        :class="{ 'btn--active': commentsOpen }"
        :aria-pressed="commentsOpen"
        aria-label="Коментарі клієнта"
        title="Коментарі клієнта"
        @click="commentsOpen = !commentsOpen"
      >
        <span class="icon icon--s icon--comment" />
        <span v-if="commentsCount > 0" class="btn__badge">
          {{ commentsCount }}
        </span>
      </button>
      <button
        type="button"
        class="btn btn--icon"
        :class="{ 'btn--active': current.isCover }"
        :disabled="!canSetCover"
        :aria-label="current.isCover ? 'Обкладинка' : 'Зробити обкладинкою'"
        :title="current.isCover ? 'Обкладинка' : 'Зробити обкладинкою'"
        @click="actions.setCover(current)"
      >
        <span class="icon icon--s icon--star-filled" />
      </button>
      <button
        type="button"
        class="btn btn--icon"
        :aria-label="actions.copied.value ? 'Скопійовано' : 'Скопіювати назву'"
        :title="actions.copied.value ? 'Скопійовано' : 'Скопіювати назву'"
        @click="actions.copyName(current)"
      >
        <span
          class="icon icon--s"
          :class="actions.copied.value ? 'icon--check' : 'icon--copy'"
        />
      </button>
      <button
        type="button"
        class="btn btn--icon"
        aria-label="Завантажити оригінал"
        title="Завантажити оригінал"
        @click="actions.download(current)"
      >
        <span class="icon icon--s icon--download" />
      </button>
      <button
        type="button"
        class="btn btn--icon"
        aria-label="Видалити"
        title="Видалити"
        @click="requestDelete(current)"
      >
        <span class="icon icon--s icon--trash" />
      </button>
    </template>
    <template v-if="current && index !== null" #footer>
      <span>
        {{ current.originalName }} · {{ index + 1 }} / {{ items.length }}
      </span>
    </template>
    <template v-if="current && commentsOpen" #panel>
      <CommentsPanel
        :comments="commentsMediaId === null ? [] : (comments.data.value ?? [])"
        :max-length="GALLERY_COMMENT_MAX_LENGTH"
        readonly
        @close="commentsOpen = false"
      />
    </template>
  </PhotoViewer>
</template>
