import { DomainErrorCode, type AdminGalleryCommentDto } from '@kadr/shared';
import { AppError } from '@common/error/app.error.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import { galleryCommentMapper } from '../mappers/gallery-comment.mapper.ts';
import type { GalleryCommentRepository } from '../repositories/gallery-comment.repository.ts';
import type { GalleryMediaRepository } from '../repositories/gallery-media.repository.ts';
import type { GalleryRepository } from '../repositories/gallery.repository.ts';

export interface ListMediaCommentsInput {
  galleryId: string;
  galleryMediaId: string;
  userId: string;
}

export class ListMediaCommentsUseCase implements UseCase<
  ListMediaCommentsInput,
  AdminGalleryCommentDto[]
> {
  constructor(
    private readonly galleryRepository: GalleryRepository,
    private readonly galleryMediaRepository: GalleryMediaRepository,
    private readonly galleryCommentRepository: GalleryCommentRepository,
  ) {}

  async execute(
    input: ListMediaCommentsInput,
  ): Promise<AdminGalleryCommentDto[]> {
    const gallery = await this.galleryRepository.findOwnedWithStats({
      id: input.galleryId,
      userId: input.userId,
    });
    if (!gallery) throw new AppError(DomainErrorCode.GALLERY_NOT_FOUND);

    const galleryMedia = await this.galleryMediaRepository.findOneInGallery({
      galleryId: gallery.id,
      id: input.galleryMediaId,
    });
    if (!galleryMedia) {
      throw new AppError(DomainErrorCode.GALLERY_MEDIA_NOT_FOUND);
    }

    const comments = await this.galleryCommentRepository.findByMedia({
      galleryMediaId: galleryMedia.id,
    });
    return comments.map((comment) => galleryCommentMapper.toAdminDto(comment));
  }
}
