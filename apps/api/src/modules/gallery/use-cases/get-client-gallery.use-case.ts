import type { ClientGalleryDto } from '@kadr/shared';
import type { UseCase } from '@common/use-case/use-case.ts';
import type { GalleryMediaRepository } from '../repositories/gallery-media.repository.ts';
import type { GalleryCommentRepository } from '../repositories/gallery-comment.repository.ts';
import type { GalleryRepository } from '../repositories/gallery.repository.ts';
import { galleryMapper } from '../mappers/gallery.mapper.ts';
import { mediaViewUrlsBuilder } from '../mappers/media-view-urls.builder.ts';
import { AppError } from '@common/error/app.error.ts';
import { DomainErrorCode } from '@kadr/shared';
import type { FileStorage } from '@kadr/storage';
import type { GalleryComment } from '../entities/gallery-comment.entity.ts';

export interface GetClientGalleryInput {
    token: string;
}

export class GetClientGalleryUseCase implements UseCase<
GetClientGalleryInput,
ClientGalleryDto
> {
    constructor(
        private readonly galleryRepository: GalleryRepository,
        private readonly galleryMediaRepository: GalleryMediaRepository,
        private readonly galleryCommentRepository: GalleryCommentRepository,
        private readonly fileStorage: FileStorage,
    ) {}
     async execute(input: GetClientGalleryInput): Promise<ClientGalleryDto> {
    const found = await this.galleryRepository.findByShareToken({
      token: input.token,
    });
    
    if (!found) {
      throw new AppError(DomainErrorCode.GALLERY_NOT_FOUND);
    }
    const gallery = found;

    const [mediaList, comments] = await Promise.all([
      this.galleryMediaRepository.listReadyInGallery({ galleryId: gallery.id }),
      this.galleryCommentRepository.listInGallery({ galleryId: gallery.id }),
    ]);

    const urls = await mediaViewUrlsBuilder.build(
      this.fileStorage,
      mediaList.map((item) => item.media),
    );

    const commentsByMedia = new Map<string, GalleryComment[]>();
    for (const comment of comments) {
      const list = commentsByMedia.get(comment.galleryMediaId) ?? [];
      list.push(comment);
      commentsByMedia.set(comment.galleryMediaId, list);
    }

    return galleryMapper.toClientGalleryDto({
      gallery,
      mediaList,
      commentsByMedia,
      urls,
    });
  }
}