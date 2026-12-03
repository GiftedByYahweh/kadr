import { DomainErrorCode, MediaStatus } from '@kadr/shared';
import type { UnitOfWork } from '@kadr/db';
import { AppError } from '@common/error/app.error.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import type { GalleryMediaRepository } from '../repositories/gallery-media.repository.ts';
import type { GalleryRepository } from '../repositories/gallery.repository.ts';

export interface SetGalleryCoverInput {
  galleryId: string;
  galleryMediaId: string;
  userId: string;
}

export class SetGalleryCoverUseCase implements UseCase<
  SetGalleryCoverInput,
  void
> {
  constructor(
    private readonly galleryRepository: GalleryRepository,
    private readonly galleryMediaRepository: GalleryMediaRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async execute(input: SetGalleryCoverInput) {
    const gallery = await this.galleryRepository.findOwnedWithStats({
      id: input.galleryId,
      userId: input.userId,
    });
    if (!gallery) throw new AppError(DomainErrorCode.GALLERY_NOT_FOUND);
    if (gallery.trashedAt !== null) {
      throw new AppError(DomainErrorCode.GALLERY_TRASHED);
    }

    const galleryMedia = await this.galleryMediaRepository.findOneInGallery({
      galleryId: gallery.id,
      id: input.galleryMediaId,
    });
    if (!galleryMedia) {
      throw new AppError(DomainErrorCode.GALLERY_MEDIA_NOT_FOUND);
    }
    if (galleryMedia.media.status === MediaStatus.UPLOADING) {
      throw new AppError(DomainErrorCode.MEDIA_NOT_READY);
    }

    await this.uow.run(async () => {
      const currentCover = await this.galleryMediaRepository.findCover({
        galleryId: gallery.id,
      });
      if (currentCover) {
        await this.galleryMediaRepository.update({
          galleryId: gallery.id,
          ids: [currentCover.id],
          isCover: false,
        });
      }
      await this.galleryMediaRepository.update({
        galleryId: gallery.id,
        ids: [galleryMedia.id],
        isCover: true,
      });
    });
  }
}
