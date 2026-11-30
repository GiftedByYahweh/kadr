import {
  DomainErrorCode,
  type ImageContentType,
  type MediaUploadTargetDto,
} from '@kadr/shared';
import { AppError } from '@common/error/app.error.ts';
import type { FileStorage } from '@common/storage/file-storage.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import type { GalleryRepository } from '../repositories/gallery.repository.ts';
import type {
  CreatedGalleryMedia,
  CreateGalleryMediaUseCase,
} from './create-gallery-media.use-case.ts';

export interface StartMediaUploadsFile {
  name: string;
  contentType: ImageContentType;
  sizeBytes: number;
}

export interface StartMediaUploadsInput {
  galleryId: string;
  userId: string;
  files: StartMediaUploadsFile[];
}

export class StartMediaUploadsUseCase implements UseCase<
  StartMediaUploadsInput,
  MediaUploadTargetDto[]
> {
  constructor(
    private readonly galleryRepository: GalleryRepository,
    private readonly createGalleryMedia: CreateGalleryMediaUseCase,
    private readonly fileStorage: FileStorage,
  ) {}

  async execute(
    input: StartMediaUploadsInput,
  ): Promise<MediaUploadTargetDto[]> {
    const gallery = await this.galleryRepository.findOwnedWithStats({
      id: input.galleryId,
      userId: input.userId,
    });
    if (!gallery) throw new AppError(DomainErrorCode.GALLERY_NOT_FOUND);
    if (gallery.trashedAt !== null) {
      throw new AppError(DomainErrorCode.GALLERY_TRASHED);
    }

    const created = await this.createGalleryMedia.execute({
      galleryId: gallery.id,
      userId: input.userId,
      files: input.files,
    });

    return Promise.all(created.map((item) => this.uploadTarget(item)));
  }

  private async uploadTarget(
    item: CreatedGalleryMedia,
  ): Promise<MediaUploadTargetDto> {
    const uploadUrl = await this.fileStorage.presignUpload({
      key: item.media.storageKey,
      contentType: item.media.contentType,
      contentLength: item.media.sizeBytes,
    });
    return { mediaId: item.galleryMedia.id, uploadUrl };
  }
}
