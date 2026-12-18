import {
  DomainErrorCode,
  type AdminGalleryDto,
  type UpdateGalleryRequest,
} from '@kadr/shared';
import { AppError } from '@common/error/app.error.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import { galleryService } from '../gallery.service.ts';
import { galleryMapper } from '../mappers/gallery.mapper.ts';
import type { GalleryRepository } from '../repositories/gallery.repository.ts';

export interface UpdateGalleryInput extends UpdateGalleryRequest {
  id: string;
  userId: string;
}

export class UpdateGalleryUseCase implements UseCase<
  UpdateGalleryInput,
  AdminGalleryDto
> {
  constructor(
    private readonly galleryRepository: GalleryRepository,
    private readonly galleryUrl: string,
  ) {}

  async execute(input: UpdateGalleryInput): Promise<AdminGalleryDto> {
    const current = await this.galleryRepository.findOwnedWithStats({
      id: input.id,
      userId: input.userId,
    });
    if (!current) throw new AppError(DomainErrorCode.GALLERY_NOT_FOUND);
    if (current.trashedAt !== null) {
      throw new AppError(DomainErrorCode.GALLERY_TRASHED);
    }
    const isExpiryInPast = galleryService.isExpired(
      input.expiresAt,
      new Date(),
    );
    if (isExpiryInPast) {
      throw new AppError(DomainErrorCode.GALLERY_EXPIRY_IN_PAST);
    }

    await this.galleryRepository.update({
      id: input.id,
      title: input.title,
      expiresAt: input.expiresAt,
      includedCount: input.includedCount,
      extraPrice: input.extraPrice,
      currency: input.currency,
    });

    const updated = await this.galleryRepository.findOwnedWithStats({
      id: input.id,
      userId: input.userId,
    });
    if (!updated) throw new AppError(DomainErrorCode.GALLERY_NOT_FOUND);
    const shareUrl = galleryService.shareUrl(
      this.galleryUrl,
      updated.shareToken,
    );
    return galleryMapper.toAdminDto(updated, shareUrl, null);
  }
}
