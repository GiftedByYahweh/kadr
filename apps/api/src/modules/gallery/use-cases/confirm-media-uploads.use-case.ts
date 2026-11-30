import {
  DomainErrorCode,
  MediaStatus,
  type AdminGalleryMediaDto,
} from '@kadr/shared';
import { AppError } from '@common/error/app.error.ts';
import type { FileStorage } from '@common/storage/file-storage.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import type { GalleryMedia } from '../entities/gallery-media.entity.ts';
import type { Gallery } from '../entities/gallery.entity.ts';
import { galleryMediaMapper } from '../mappers/gallery-media.mapper.ts';
import type { GalleryMediaRepository } from '../repositories/gallery-media.repository.ts';
import type { GalleryRepository } from '../repositories/gallery.repository.ts';
import type { QueueMediaPreviewsUseCase } from './queue-media-previews.use-case.ts';

export interface ConfirmMediaUploadsInput {
  galleryId: string;
  userId: string;
  mediaIds: string[];
}

export class ConfirmMediaUploadsUseCase implements UseCase<
  ConfirmMediaUploadsInput,
  AdminGalleryMediaDto[]
> {
  constructor(
    private readonly galleryRepository: GalleryRepository,
    private readonly galleryMediaRepository: GalleryMediaRepository,
    private readonly queueMediaPreviews: QueueMediaPreviewsUseCase,
    private readonly fileStorage: FileStorage,
  ) {}

  async execute(
    input: ConfirmMediaUploadsInput,
  ): Promise<AdminGalleryMediaDto[]> {
    const gallery = await this.galleryRepository.findOwnedWithStats({
      id: input.galleryId,
      userId: input.userId,
    });
    if (!gallery) throw new AppError(DomainErrorCode.GALLERY_NOT_FOUND);
    if (gallery.trashedAt !== null) {
      throw new AppError(DomainErrorCode.GALLERY_TRASHED);
    }

    const mediaIds = new Set(input.mediaIds);
    const media = await this.galleryMediaRepository.findInGallery({
      galleryId: gallery.id,
      ids: [...mediaIds],
    });
    if (media.length !== mediaIds.size) {
      throw new AppError(DomainErrorCode.MEDIA_UPLOAD_NOT_FOUND);
    }

    await this.confirmUploading(gallery, media);

    return media.map((item) => {
      const confirmed = ConfirmMediaUploadsUseCase.afterConfirm(item);
      return galleryMediaMapper.toAdminDto(confirmed);
    });
  }

  private async confirmUploading(gallery: Gallery, media: GalleryMedia[]) {
    const uploading = media.filter(
      (item) => item.media.status === MediaStatus.UPLOADING,
    );
    if (uploading.length === 0) return;

    await Promise.all(uploading.map((item) => this.assertUploaded(item)));
    const mediaIds = uploading.map((item) => item.media.id);
    await this.queueMediaPreviews.execute({
      galleryId: gallery.id,
      userId: gallery.userId,
      mediaIds,
    });
  }

  private async assertUploaded(galleryMedia: GalleryMedia) {
    const { storageKey, sizeBytes } = galleryMedia.media;
    const file = await this.fileStorage.head(storageKey);
    if (file?.sizeBytes !== sizeBytes) {
      throw new AppError(DomainErrorCode.MEDIA_UPLOAD_NOT_FOUND);
    }
  }

  private static afterConfirm(galleryMedia: GalleryMedia): GalleryMedia {
    if (galleryMedia.media.status !== MediaStatus.UPLOADING) {
      return galleryMedia;
    }
    const media = { ...galleryMedia.media, status: MediaStatus.PROCESSING };
    return { ...galleryMedia, media };
  }
}
