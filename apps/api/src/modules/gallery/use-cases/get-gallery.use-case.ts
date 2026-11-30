import { DomainErrorCode, type AdminGalleryDto } from '@kadr/shared';
import type { FileStorage } from '@kadr/storage';
import { AppError } from '@common/error/app.error.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import type { GalleryWithStats } from '../entities/gallery.entity.ts';
import { galleryService } from '../gallery.service.ts';
import { mediaStorageKeys } from '@common/storage/media-storage-keys.ts';
import { galleryMapper } from '../mappers/gallery.mapper.ts';
import type { GalleryRepository } from '../repositories/gallery.repository.ts';

export interface GetGalleryInput {
  id: string;
  userId: string;
}

export class GetGalleryUseCase implements UseCase<
  GetGalleryInput,
  AdminGalleryDto
> {
  constructor(
    private readonly galleryRepository: GalleryRepository,
    private readonly galleryUrl: string,
    private readonly fileStorage: FileStorage,
  ) {}

  async execute(input: GetGalleryInput): Promise<AdminGalleryDto> {
    const gallery = await this.galleryRepository.findOwnedWithStats({
      id: input.id,
      userId: input.userId,
    });
    if (gallery === null) throw new AppError(DomainErrorCode.GALLERY_NOT_FOUND);
    const coverUrl = await this.signCover(gallery);
    const shareUrl = galleryService.shareUrl(
      this.galleryUrl,
      gallery.shareToken,
    );
    return galleryMapper.toAdminDto(gallery, shareUrl, coverUrl);
  }

  private async signCover(gallery: GalleryWithStats) {
    if (gallery.coverStorageKey === null) return null;
    return this.fileStorage.presignDownload({
      key: mediaStorageKeys.preview(gallery.coverStorageKey),
      downloadFileName: null,
    });
  }
}
