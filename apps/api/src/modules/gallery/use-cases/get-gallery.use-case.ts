import { DomainErrorCode, type AdminGalleryDto } from '@kadr/shared';
import type { FileStorage } from '@kadr/storage';
import { AppError } from '@common/error/app.error.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import { galleryService } from '../gallery.service.ts';
import { mediaPreviewUrlsBuilder } from '@common/media/media-preview-urls.builder.ts';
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
    const coverUrl = await mediaPreviewUrlsBuilder.sign(
      this.fileStorage,
      gallery.cover,
    );
    const shareUrl = galleryService.shareUrl(
      this.galleryUrl,
      gallery.shareToken,
    );
    return galleryMapper.toAdminDto(gallery, shareUrl, coverUrl);
  }
}
