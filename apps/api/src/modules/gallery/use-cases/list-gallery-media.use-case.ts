import {
  DomainErrorCode,
  type AdminGalleryMediaDto,
  type ListGalleryMediaQuery,
  type CursorPageDto,
} from '@kadr/shared';
import type { FileStorage } from '@kadr/storage';
import { AppError } from '@common/error/app.error.ts';
import { mediaCursorCodec } from '@common/cursor-pagination/media-cursor.codec.ts';
import {
  mediaViewUrlsBuilder,
  type MediaViewUrls,
} from '@common/media/media-view-urls.builder.ts';
import { keysetPage } from '@common/cursor-pagination/keyset-page.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import { galleryMediaMapper } from '../mappers/gallery-media.mapper.ts';
import type { GalleryMediaRepository } from '../repositories/gallery-media.repository.ts';
import type { GalleryRepository } from '../repositories/gallery.repository.ts';

export interface ListGalleryMediaInput extends ListGalleryMediaQuery {
  galleryId: string;
  userId: string;
}

export class ListGalleryMediaUseCase implements UseCase<
  ListGalleryMediaInput,
  CursorPageDto<AdminGalleryMediaDto>
> {
  private static readonly NO_URLS: MediaViewUrls = {
    previewUrl: null,
    originalUrl: null,
  };

  constructor(
    private readonly galleryRepository: GalleryRepository,
    private readonly galleryMediaRepository: GalleryMediaRepository,
    private readonly fileStorage: FileStorage,
  ) {}

  async execute(
    input: ListGalleryMediaInput,
  ): Promise<CursorPageDto<AdminGalleryMediaDto>> {
    const { galleryId, userId, limit, cursor, liked } = input;
    const gallery = await this.galleryRepository.findOwnedWithStats({
      id: galleryId,
      userId,
    });
    if (!gallery) throw new AppError(DomainErrorCode.GALLERY_NOT_FOUND);

    const after = mediaCursorCodec.decode(cursor);
    const [rows, total] = await Promise.all([
      this.galleryMediaRepository.listInGallery({
        galleryId: gallery.id,
        likedOnly: liked,
        after,
        limit: keysetPage.fetchLimit(limit),
      }),
      this.galleryMediaRepository.countInGallery({
        galleryId: gallery.id,
        likedOnly: liked,
      }),
    ]);
    const page = keysetPage.of(rows, limit);

    const media = page.items.map((item) => item.media);
    const viewUrls = await mediaViewUrlsBuilder.build(this.fileStorage, media);
    const items = page.items.map((item) => {
      const urls =
        viewUrls.get(item.media.id) ?? ListGalleryMediaUseCase.NO_URLS;
      return galleryMediaMapper.toAdminDto(item, urls);
    });
    return keysetPage.toDto({
      page,
      items,
      total,
      encodeCursor: (row) => mediaCursorCodec.encode(row),
    });
  }
}
