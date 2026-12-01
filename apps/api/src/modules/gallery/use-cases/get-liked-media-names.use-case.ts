import { DomainErrorCode, type LikedMediaNamesDto } from '@kadr/shared';
import { AppError } from '@common/error/app.error.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import type { GalleryMediaRepository } from '../repositories/gallery-media.repository.ts';
import type { GalleryRepository } from '../repositories/gallery.repository.ts';

export interface GetLikedMediaNamesInput {
  galleryId: string;
  userId: string;
}

export class GetLikedMediaNamesUseCase implements UseCase<
  GetLikedMediaNamesInput,
  LikedMediaNamesDto
> {
  constructor(
    private readonly galleryRepository: GalleryRepository,
    private readonly galleryMediaRepository: GalleryMediaRepository,
  ) {}

  async execute(input: GetLikedMediaNamesInput): Promise<LikedMediaNamesDto> {
    const gallery = await this.galleryRepository.findOwnedWithStats({
      id: input.galleryId,
      userId: input.userId,
    });
    if (!gallery) throw new AppError(DomainErrorCode.GALLERY_NOT_FOUND);

    const names = await this.galleryMediaRepository.findLikedNames({
      galleryId: gallery.id,
    });
    return { names };
  }
}
