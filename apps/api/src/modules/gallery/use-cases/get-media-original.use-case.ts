import {
  DomainErrorCode,
  MediaStatus,
  type MediaOriginalDto,
} from '@kadr/shared';
import type { FileStorage } from '@kadr/storage';
import { AppError } from '@common/error/app.error.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import type { GalleryMediaRepository } from '../repositories/gallery-media.repository.ts';
import type { GalleryRepository } from '../repositories/gallery.repository.ts';

export interface GetMediaOriginalInput {
  galleryId: string;
  galleryMediaId: string;
  userId: string;
}

export class GetMediaOriginalUseCase implements UseCase<
  GetMediaOriginalInput,
  MediaOriginalDto
> {
  constructor(
    private readonly galleryRepository: GalleryRepository,
    private readonly galleryMediaRepository: GalleryMediaRepository,
    private readonly fileStorage: FileStorage,
  ) {}

  async execute(input: GetMediaOriginalInput): Promise<MediaOriginalDto> {
    const gallery = await this.galleryRepository.findOwnedWithStats({
      id: input.galleryId,
      userId: input.userId,
    });
    if (!gallery) throw new AppError(DomainErrorCode.GALLERY_NOT_FOUND);

    const galleryMedia = await this.galleryMediaRepository.findOneInGallery({
      galleryId: gallery.id,
      id: input.galleryMediaId,
    });
    if (!galleryMedia || galleryMedia.media.status === MediaStatus.UPLOADING) {
      throw new AppError(DomainErrorCode.GALLERY_MEDIA_NOT_FOUND);
    }

    const url = await this.fileStorage.presignDownload({
      key: galleryMedia.media.storageKey,
      downloadFileName: galleryMedia.media.originalName,
    });
    return { url };
  }
}
