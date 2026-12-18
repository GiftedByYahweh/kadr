import type { ClientGalleryDto } from '@kadr/shared';
import type { FileStorage } from '@kadr/storage';
import { mediaViewUrlsBuilder } from '@common/media/media-view-urls.builder.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import { galleryService } from '../gallery.service.ts';
import { galleryMapper } from '../mappers/gallery.mapper.ts';
import type { GalleryCommentRepository } from '../repositories/gallery-comment.repository.ts';
import type { GalleryMediaRepository } from '../repositories/gallery-media.repository.ts';
import type { GalleryRepository } from '../repositories/gallery.repository.ts';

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
      shareToken: input.token,
    });
    const gallery = galleryService.assertOpenForClient(found, new Date());

    const [media, comments] = await Promise.all([
      this.galleryMediaRepository.listReadyInGallery({ galleryId: gallery.id }),
      this.galleryCommentRepository.listInGallery({ galleryId: gallery.id }),
    ]);
    const viewUrls = await mediaViewUrlsBuilder.build(
      this.fileStorage,
      media.map((item) => item.media),
    );
    return galleryMapper.toClientGalleryDto(
      gallery,
      media,
      viewUrls,
      galleryService.groupCommentsByMedia(comments),
    );
  }
}
