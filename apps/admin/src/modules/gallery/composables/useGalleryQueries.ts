import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/vue-query';
import { computed, type Ref } from 'vue';
import { hasPendingMedia } from '@/modules/gallery/domain/gallery-media.ts';
import { galleriesService } from '@/modules/gallery/services/galleries.service.ts';

const GALLERIES_KEY = 'galleries';
const GALLERY_PAGE_SIZE = 24;
const FIRST_PAGE = 1;
const MEDIA_PAGE_SIZE = 60;
const PENDING_MEDIA_REFRESH_MS = 3000;

export const galleryQueryKeys = {
  all: [GALLERIES_KEY],
  list: (trashed: boolean, search: string) => [
    GALLERIES_KEY,
    'list',
    trashed,
    search,
  ],
  counts: [GALLERIES_KEY, 'counts'],
  details: (id: string) => [GALLERIES_KEY, 'details', id],
  media: (id: string, liked: boolean) => [GALLERIES_KEY, 'media', id, liked],
  comments: (galleryId: string, mediaId: string) => [
    GALLERIES_KEY,
    'comments',
    galleryId,
    mediaId,
  ],
};

export function useGalleryList(trashed: Ref<boolean>, search: Ref<string>) {
  return useInfiniteQuery({
    queryKey: computed(() =>
      galleryQueryKeys.list(trashed.value, search.value),
    ),
    queryFn: ({ pageParam }) =>
      galleriesService.list({
        trashed: trashed.value,
        search: search.value,
        page: pageParam,
        pageSize: GALLERY_PAGE_SIZE,
      }),
    initialPageParam: FIRST_PAGE,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.hasNextPage ? allPages.length + 1 : undefined,
    placeholderData: keepPreviousData,
  });
}

export function useGalleryCounts() {
  return useQuery({
    queryKey: galleryQueryKeys.counts,
    queryFn: galleriesService.counts,
  });
}

export function useGallery(id: Ref<string>) {
  return useQuery({
    queryKey: computed(() => galleryQueryKeys.details(id.value)),
    queryFn: () => galleriesService.get(id.value),
    retry: false,
  });
}

export function useGalleryMedia(galleryId: Ref<string>, liked: Ref<boolean>) {
  return useInfiniteQuery({
    queryKey: computed(() =>
      galleryQueryKeys.media(galleryId.value, liked.value),
    ),
    queryFn: ({ pageParam }) =>
      galleriesService.listMedia({
        galleryId: galleryId.value,
        cursor: pageParam,
        limit: MEDIA_PAGE_SIZE,
        liked: liked.value,
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.pagination.nextCursor,
    refetchInterval: (query) => {
      const pages = query.state.data?.pages ?? [];
      const isPending = hasPendingMedia(pages);
      return isPending ? PENDING_MEDIA_REFRESH_MS : false;
    },
  });
}

export function useMediaComments(
  galleryId: Ref<string>,
  mediaId: Ref<string | null>,
) {
  return useQuery({
    queryKey: computed(() =>
      galleryQueryKeys.comments(galleryId.value, mediaId.value ?? ''),
    ),
    queryFn: () =>
      galleriesService.mediaComments({
        galleryId: galleryId.value,
        mediaId: mediaId.value ?? '',
      }),
    enabled: computed(() => mediaId.value !== null),
  });
}

export function useGalleryMutation<TInput, TResult>(
  mutationFn: (input: TInput) => Promise<TResult>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: galleryQueryKeys.all });
    },
  });
}
