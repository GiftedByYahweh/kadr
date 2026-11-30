import { DomainErrorCode } from '@kadr/shared';
import { AppError } from '@common/error/app.error.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import type { GalleryMediaRepository } from '../repositories/gallery-media.repository.ts';
import type { GalleryRepository } from '../repositories/gallery.repository.ts';

export interface MoveGalleryMediaInput {
  galleryId: string;
  galleryMediaId: string;
  afterGalleryMediaId: string | null;
  userId: string;
}

export class MoveGalleryMediaUseCase implements UseCase<
  MoveGalleryMediaInput,
  void
> {
  constructor(
    private readonly galleryRepository: GalleryRepository,
    private readonly galleryMediaRepository: GalleryMediaRepository,
  ) {}

  async execute(input: MoveGalleryMediaInput) {
    const gallery = await this.galleryRepository.findOwnedWithStats({
      id: input.galleryId,
      userId: input.userId,
    });
    if (gallery?.trashedAt !== null) {
      throw new AppError(DomainErrorCode.GALLERY_NOT_FOUND);
    }
    if (input.afterGalleryMediaId === input.galleryMediaId) return;

    const ids = [input.galleryMediaId];
    if (input.afterGalleryMediaId !== null) ids.push(input.afterGalleryMediaId);
    const found = await this.galleryMediaRepository.findInGallery({
      galleryId: gallery.id,
      ids,
    });
    if (found.length !== ids.length) {
      throw new AppError(DomainErrorCode.GALLERY_MEDIA_NOT_FOUND);
    }

    await this.galleryMediaRepository.moveAfter({
      galleryId: gallery.id,
      id: input.galleryMediaId,
      afterId: input.afterGalleryMediaId,
    });
  }
}
