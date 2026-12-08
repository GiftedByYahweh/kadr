import { DomainErrorCode, type ClientGalleryCommentDto } from '@kadr/shared';
import { AppError } from '@common/error/app.error.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import type { GalleryCommentRepository } from '../repositories/gallery-comment.repository.ts';
import type { GalleryMediaRepository } from '../repositories/gallery-media.repository.ts';
import { galleryCommentMapper } from '../mappers/gallery-comment.mapper.ts';
import type { ResolveGalleryAccessUseCase } from './resolve-gallery-access.use-case.ts';

export interface AddMediaCommentInput {
    token: string,
    mediaId: string,
    text: string,
    visitorIp?: string,
}

export class AddMediaCommentUseCase implements UseCase<
  AddMediaCommentInput,
  ClientGalleryCommentDto
> {
    constructor(
        private readonly resolveGalleryAccess: ResolveGalleryAccessUseCase,
        private readonly galleryCommentRepository: GalleryCommentRepository,
        private readonly galleryMediaRepository: GalleryMediaRepository,
  ) {}

  async execute(input: AddMediaCommentInput): Promise<ClientGalleryCommentDto> {
    const  gallery  = await this.resolveGalleryAccess.execute({
        token: input.token
    });
    const media = await this.galleryMediaRepository.findOneInGallery({
        galleryId: gallery.id,
        id: input.mediaId,
    });
    if(!media) throw new AppError(DomainErrorCode.GALLERY_MEDIA_NOT_FOUND);

    const comment = await this.galleryCommentRepository.create({
        mediaId: media.id,
        text: input.text,
        visitorIp: input.visitorIp ?? null,
    });

    return galleryCommentMapper.toClientDto(comment)
  }
}