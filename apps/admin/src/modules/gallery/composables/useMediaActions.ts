import type { AdminGalleryMediaDto } from '@kadr/shared';
import { computed, ref } from 'vue';
import { useGalleryMutation } from '@/modules/gallery/composables/useGalleryQueries.ts';
import { galleriesService } from '@/modules/gallery/services/galleries.service.ts';
import { useCopyText } from '@/shared/composables/useCopyText.ts';

export function useMediaActions(galleryId: () => string) {
  const coverMutation = useGalleryMutation(galleriesService.setCover);
  const { copied, error: copyError, copy } = useCopyText();
  const downloadError = ref('');

  const error = computed(
    () =>
      coverMutation.error.value?.message ??
      (copyError.value || downloadError.value),
  );

  function setCover(media: AdminGalleryMediaDto): void {
    coverMutation.mutate({ galleryId: galleryId(), mediaId: media.id });
  }

  async function copyName(media: AdminGalleryMediaDto): Promise<void> {
    await copy(media.originalName);
  }

  async function download(media: AdminGalleryMediaDto): Promise<void> {
    try {
      const url = await galleriesService.mediaOriginalUrl({
        galleryId: galleryId(),
        mediaId: media.id,
      });
      downloadError.value = '';
      window.location.assign(url);
    } catch (err: unknown) {
      downloadError.value = err instanceof Error ? err.message : String(err);
    }
  }

  return { copied, error, setCover, copyName, download };
}
