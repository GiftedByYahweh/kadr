import { DomainErrorCode, type GalleryCommentDto } from '@kadr/shared';
import { AppError } from '@common/error/app.error.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import { galleryService } from '../gallery.service.ts';
import { galleryCommentMapper } from '../mappers/gallery-comment.mapper.ts';
import type { GalleryCommentRepository } from '../repositories/gallery-comment.repository.ts';
import type { GalleryMediaRepository } from '../repositories/gallery-media.repository.ts';
import type { GalleryRepository } from '../repositories/gallery.repository.ts';

export interface AddMediaCommentInput {
  token: string;
  galleryMediaId: string;
  text: string;
}

export class AddMediaCommentUseCase implements UseCase<
  AddMediaCommentInput,
  GalleryCommentDto
> {
  constructor(
    private readonly galleryRepository: GalleryRepository,
    private readonly galleryMediaRepository: GalleryMediaRepository,
    private readonly galleryCommentRepository: GalleryCommentRepository,
  ) {}

  async execute(input: AddMediaCommentInput): Promise<GalleryCommentDto> {
    const found = await this.galleryRepository.findByShareToken({
      shareToken: input.token,
    });
    const gallery = galleryService.assertOpenForClient(found, new Date());
    const media = await this.galleryMediaRepository.findOneInGallery({
      galleryId: gallery.id,
      id: input.galleryMediaId,
    });
    if (!media) throw new AppError(DomainErrorCode.GALLERY_MEDIA_NOT_FOUND);

    const comment = await this.galleryCommentRepository.create({
      galleryMediaId: input.galleryMediaId,
      text: input.text,
    });
    return galleryCommentMapper.toDto(comment);
  }
}
