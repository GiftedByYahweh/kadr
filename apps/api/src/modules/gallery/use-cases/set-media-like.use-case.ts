import { DomainErrorCode } from '@kadr/shared';
import { AppError } from '@common/error/app.error.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import { galleryService } from '../gallery.service.ts';
import type { GalleryMediaRepository } from '../repositories/gallery-media.repository.ts';
import type { GalleryRepository } from '../repositories/gallery.repository.ts';

export interface SetMediaLikeInput {
  token: string;
  galleryMediaId: string;
  liked: boolean;
}

export class SetMediaLikeUseCase implements UseCase<SetMediaLikeInput, void> {
  constructor(
    private readonly galleryRepository: GalleryRepository,
    private readonly galleryMediaRepository: GalleryMediaRepository,
  ) {}

  async execute(input: SetMediaLikeInput) {
    const now = new Date();
    const found = await this.galleryRepository.findByShareToken({
      shareToken: input.token,
    });
    const gallery = galleryService.assertOpenForClient(found, now);
    const media = await this.galleryMediaRepository.findOneInGallery({
      galleryId: gallery.id,
      id: input.galleryMediaId,
    });
    if (!media) throw new AppError(DomainErrorCode.GALLERY_MEDIA_NOT_FOUND);

    await this.galleryMediaRepository.update({
      galleryId: gallery.id,
      ids: [input.galleryMediaId],
      likedAt: input.liked ? now : null,
    });
  }
}
