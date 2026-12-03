import { DomainErrorCode, type Logger } from '@kadr/shared';
import type { FileStorage } from '@kadr/storage';
import { AppError } from '@common/error/app.error.ts';
import type { MediaRepository } from '@common/media/repositories/media.repository.ts';
import { mediaStorageKeys } from '@common/storage/media-storage-keys.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import type { GalleryMediaRepository } from '../repositories/gallery-media.repository.ts';
import type { GalleryRepository } from '../repositories/gallery.repository.ts';

export interface DeleteGalleryMediaInput {
  galleryId: string;
  galleryMediaIds: string[];
  userId: string;
}

export class DeleteGalleryMediaUseCase implements UseCase<
  DeleteGalleryMediaInput,
  void
> {
  constructor(
    private readonly galleryRepository: GalleryRepository,
    private readonly galleryMediaRepository: GalleryMediaRepository,
    private readonly mediaRepository: MediaRepository,
    private readonly fileStorage: FileStorage,
    private readonly logger: Logger,
  ) {}

  async execute(input: DeleteGalleryMediaInput) {
    const gallery = await this.galleryRepository.findOwnedWithStats({
      id: input.galleryId,
      userId: input.userId,
    });
    if (gallery?.trashedAt !== null) {
      throw new AppError(DomainErrorCode.GALLERY_NOT_FOUND);
    }

    const galleryMediaIds = [...new Set(input.galleryMediaIds)];
    const galleryMedia = await this.galleryMediaRepository.findInGallery({
      galleryId: gallery.id,
      ids: galleryMediaIds,
    });
    if (galleryMedia.length !== galleryMediaIds.length) {
      throw new AppError(DomainErrorCode.GALLERY_MEDIA_NOT_FOUND);
    }

    const mediaIds = galleryMedia.map((item) => item.media.id);
    await this.mediaRepository.deleteMany({ ids: mediaIds });
    const folders = galleryMedia.map((item) =>
      mediaStorageKeys.folder(item.media.storageKey),
    );
    await this.deleteFolders(folders);
  }

  private async deleteFolders(folders: string[]): Promise<void> {
    const results = await Promise.allSettled(
      folders.map((folder) => this.fileStorage.deletePrefix(folder)),
    );
    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        const error: unknown = result.reason;
        this.logger.error('Gallery', 'Failed to delete media folder', {
          folder: folders[index],
          error,
        });
      }
    });
  }
}
