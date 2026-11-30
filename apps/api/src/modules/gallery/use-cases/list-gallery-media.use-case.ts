import {
  DomainErrorCode,
  MediaStatus,
  type AdminGalleryMediaDto,
  type ListGalleryMediaQuery,
  type CursorPageDto,
} from '@kadr/shared';
import type { FileStorage } from '@kadr/storage';
import { AppError } from '@common/error/app.error.ts';
import { mediaCursorCodec } from '@common/cursor-pagination/media-cursor.codec.ts';
import { mediaStorageKeys } from '@common/storage/media-storage-keys.ts';
import { keysetPage } from '@common/cursor-pagination/keyset-page.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import type { GalleryMedia } from '../entities/gallery-media.entity.ts';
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
  constructor(
    private readonly galleryRepository: GalleryRepository,
    private readonly galleryMediaRepository: GalleryMediaRepository,
    private readonly fileStorage: FileStorage,
  ) {}

  async execute(
    input: ListGalleryMediaInput,
  ): Promise<CursorPageDto<AdminGalleryMediaDto>> {
    const { galleryId, userId, limit, cursor } = input;
    const gallery = await this.galleryRepository.findOwnedWithStats({
      id: galleryId,
      userId,
    });
    if (!gallery) throw new AppError(DomainErrorCode.GALLERY_NOT_FOUND);

    const after = mediaCursorCodec.decode(cursor);
    const [rows, total] = await Promise.all([
      this.galleryMediaRepository.listInGallery({
        galleryId: gallery.id,
        after,
        limit: keysetPage.fetchLimit(limit),
      }),
      this.galleryMediaRepository.countInGallery({ galleryId: gallery.id }),
    ]);
    const page = keysetPage.of(rows, limit);

    const items = await Promise.all(
      page.items.map(async (item) => {
        const previewUrl = await this.signPreview(item);
        return galleryMediaMapper.toAdminDto(item, previewUrl);
      }),
    );
    return keysetPage.toDto({
      page,
      items,
      total,
      encodeCursor: (row) => mediaCursorCodec.encode(row),
    });
  }

  private async signPreview(galleryMedia: GalleryMedia) {
    const { status, storageKey } = galleryMedia.media;
    if (status !== MediaStatus.READY) return null;
    return this.fileStorage.presignDownload({
      key: mediaStorageKeys.preview(storageKey),
      downloadFileName: null,
    });
  }
}
