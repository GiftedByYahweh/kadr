import { DomainErrorCode, type AdminGalleryDto } from '@kadr/shared';
import { AppError } from '@common/error/app.error.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import { galleryService } from '../gallery.service.ts';
import { galleryMapper } from '../mappers/gallery.mapper.ts';
import type { GalleryRepository } from '../repositories/gallery.repository.ts';

export interface TrashGalleryInput {
  id: string;
  userId: string;
}

export class TrashGalleryUseCase implements UseCase<
  TrashGalleryInput,
  AdminGalleryDto
> {
  constructor(
    private readonly galleryRepository: GalleryRepository,
    private readonly galleryUrl: string,
  ) {}

  async execute(input: TrashGalleryInput): Promise<AdminGalleryDto> {
    const gallery = await this.galleryRepository.findOwnedWithStats({
      id: input.id,
      userId: input.userId,
    });
    if (!gallery) throw new AppError(DomainErrorCode.GALLERY_NOT_FOUND);
    if (gallery.trashedAt !== null) {
      throw new AppError(DomainErrorCode.GALLERY_TRASHED);
    }

    const trashedAt = new Date();
    await this.galleryRepository.update({
      id: input.id,
      trashedAt,
      expiresAt: gallery.expiresAt,
    });

    const shareUrl = galleryService.shareUrl(
      this.galleryUrl,
      gallery.shareToken,
    );
    return galleryMapper.toAdminDto(
      {
        ...gallery,
        trashedAt,
      },
      shareUrl,
      null,
    );
  }
}
