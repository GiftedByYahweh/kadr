import { selectionSummary, type ClientGalleryDto } from '@kadr/shared';
import { GENERIC_ERROR_MESSAGE } from '@kadr/shared/http';
import { computed, ref } from 'vue';
import {
  addMediaComment,
  fetchGallery,
  readGalleryToken,
  setMediaLike,
} from '../services/gallery.service.ts';

export const GalleryFilter = {
  ALL: 'all',
  LIKED: 'liked',
} as const;

export type GalleryFilter = (typeof GalleryFilter)[keyof typeof GalleryFilter];

const token = readGalleryToken();
const gallery = ref<ClientGalleryDto | null>(null);
const filter = ref<GalleryFilter>(GalleryFilter.ALL);
const loadError = ref('');
const actionError = ref('');

const media = computed(() => gallery.value?.media ?? []);
const likedMedia = computed(() =>
  media.value.filter((item) => item.likedAt !== null),
);
const visibleMedia = computed(() =>
  filter.value === GalleryFilter.LIKED ? likedMedia.value : media.value,
);
const summary = computed(() =>
  gallery.value
    ? selectionSummary(
        gallery.value.includedCount,
        gallery.value.extraPrice,
        likedMedia.value.length,
      )
    : null,
);

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : GENERIC_ERROR_MESSAGE;
}

function findMedia(mediaId: string) {
  return media.value.find((candidate) => candidate.id === mediaId);
}

async function load() {
  loadError.value = '';
  try {
    gallery.value = await fetchGallery(token);
  } catch (error) {
    loadError.value = errorMessage(error);
  }
}

async function toggleLike(mediaId: string) {
  const item = findMedia(mediaId);
  if (!item) return;
  const previous = item.likedAt;
  item.likedAt = previous ? null : new Date().toISOString();
  actionError.value = '';
  try {
    await setMediaLike({ token, mediaId }, { liked: previous === null });
  } catch (error) {
    item.likedAt = previous;
    actionError.value = errorMessage(error);
  }
}

async function addComment(mediaId: string, text: string) {
  actionError.value = '';
  try {
    const comment = await addMediaComment({ token, mediaId }, { text });
    findMedia(mediaId)?.comments.push(comment);
  } catch (error) {
    actionError.value = errorMessage(error);
  }
}

export function useGallery() {
  return {
    gallery,
    filter,
    media,
    likedMedia,
    visibleMedia,
    summary,
    loadError,
    actionError,
    load,
    toggleLike,
    addComment,
  };
}
