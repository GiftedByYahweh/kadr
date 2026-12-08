import { selectionSummary, type ClientGalleryDto } from '@kadr/shared';
import { computed, ref } from 'vue';
import { fetchGallery, setMediaLike } from '../services/gallery.service.ts';

export const GalleryFilter = {
  ALL: 'all',
  LIKED: 'liked',
} as const;

export type GalleryFilter = (typeof GalleryFilter)[keyof typeof GalleryFilter];

const gallery = ref<ClientGalleryDto | null>(null);
const filter = ref<GalleryFilter>(GalleryFilter.ALL);
const likeError = ref('');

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

async function load() {
  const token = window.location.pathname.split('/').pop() || '';
  gallery.value = await fetchGallery(token);
}

async function toggleLike(mediaId: string) {
  const item = media.value.find((candidate) => candidate.id === mediaId);
  if (!item) return;
  const previous = item.likedAt;
  item.likedAt = previous ? null : new Date().toISOString();
  likeError.value = '';
   const token = window.location.pathname.split('/').pop() || '';
  try {
    await setMediaLike({ mediaId,token, liked: previous === null });
  } catch (error) {
    item.likedAt = previous;
    likeError.value =
      error instanceof Error ? error.message : 'Не вдалося зберегти вибір';
  }
}

function addComment(mediaId: string, text: string) {
  const item = media.value.find((candidate) => candidate.id === mediaId);
  item?.comments.push({
    id: crypto.randomUUID(),
    text,
    createdAt: new Date().toISOString(),
  });
}

export function useGallery() {
  return {
    gallery,
    filter,
    media,
    likedMedia,
    visibleMedia,
    summary,
    likeError,
    load,
    toggleLike,
    addComment,
  };
}
