import { useQueryClient } from '@tanstack/vue-query';
import { galleryQueryKeys } from '@/modules/gallery/composables/useGalleryQueries.ts';
import { galleriesService } from '@/modules/gallery/services/galleries.service.ts';
import type { UploadDestination } from '@/shared/domain/media-upload.ts';

export function useGalleryUpload() {
  const queryClient = useQueryClient();

  return (galleryId: string): UploadDestination => ({
    start: (files) => galleriesService.startMediaUploads({ galleryId, files }),
    confirm: (mediaIds) =>
      galleriesService.confirmMediaUploads({ galleryId, mediaIds }),
    onUploaded: () => {
      void queryClient.invalidateQueries({ queryKey: galleryQueryKeys.all });
    },
  });
}
