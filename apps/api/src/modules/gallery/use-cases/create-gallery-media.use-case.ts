import { randomUUID } from 'node:crypto';
import {
  DomainErrorCode,
  GALLERY_MEDIA_MAX,
  MediaStatus,
  PENDING_UPLOADS_MAX,
  type ImageContentType,
} from '@kadr/shared';
import { AppError } from '@common/error/app.error.ts';
import type {
  NewMedia,
  MediaRepository,
} from '@common/media/repositories/media.repository.ts';
import {
  MediaArea,
  mediaStorageKeys,
} from '@common/storage/media-storage-keys.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import type { UnitOfWork } from '@kadr/db';
import type {
  NewGalleryMedia,
  GalleryMediaRepository,
} from '../repositories/gallery-media.repository.ts';
import type { StartMediaUploadsFile } from './start-media-uploads.use-case.ts';

export interface CreateGalleryMediaInput {
  galleryId: string;
  userId: string;
  files: StartMediaUploadsFile[];
}

export interface CreatedGalleryMedia {
  galleryMedia: NewGalleryMedia;
  media: NewMedia;
}

export class CreateGalleryMediaUseCase implements UseCase<
  CreateGalleryMediaInput,
  CreatedGalleryMedia[]
> {
  private static readonly EXTENSION_BY_CONTENT_TYPE: Record<
    ImageContentType,
    string
  > = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };
  private static readonly NAME_COLLATOR = new Intl.Collator('en', {
    numeric: true,
  });

  constructor(
    private readonly galleryMediaRepository: GalleryMediaRepository,
    private readonly mediaRepository: MediaRepository,
    private readonly uow: UnitOfWork,
  ) {}

  execute(input: CreateGalleryMediaInput) {
    return this.uow.run(async () => {
      await this.assertLimits(input);
      const lastPosition = await this.galleryMediaRepository.findLastPosition({
        galleryId: input.galleryId,
      });
      const firstPosition = lastPosition === null ? 0 : lastPosition + 1;
      const created = CreateGalleryMediaUseCase.build(input, firstPosition);

      const media = created.map((item) => item.media);
      const galleryMedia = created.map((item) => item.galleryMedia);
      await this.mediaRepository.createMany({ items: media });
      await this.galleryMediaRepository.createMany({ items: galleryMedia });
      return created;
    });
  }

  private async assertLimits(input: CreateGalleryMediaInput) {
    const newCount = input.files.length;
    const inGallery = await this.galleryMediaRepository.countInGallery({
      galleryId: input.galleryId,
    });
    if (inGallery + newCount > GALLERY_MEDIA_MAX) {
      throw new AppError(DomainErrorCode.GALLERY_MEDIA_LIMIT);
    }
    const uploading = await this.mediaRepository.countByUserAndStatus({
      userId: input.userId,
      status: MediaStatus.UPLOADING,
    });
    if (uploading + newCount > PENDING_UPLOADS_MAX) {
      throw new AppError(DomainErrorCode.PENDING_UPLOADS_LIMIT);
    }
  }

  private static build(
    input: CreateGalleryMediaInput,
    firstPosition: number,
  ): CreatedGalleryMedia[] {
    const prefix = mediaStorageKeys.areaPrefix(
      input.userId,
      MediaArea.GALLERIES,
      input.galleryId,
    );
    const byName = input.files.toSorted((a, b) =>
      CreateGalleryMediaUseCase.NAME_COLLATOR.compare(a.name, b.name),
    );
    return input.files.map((file) => {
      const mediaId = randomUUID();
      const extension =
        CreateGalleryMediaUseCase.EXTENSION_BY_CONTENT_TYPE[file.contentType];
      const media: NewMedia = {
        id: mediaId,
        userId: input.userId,
        originalName: file.name,
        storageKey: mediaStorageKeys.original(prefix, mediaId, extension),
        status: MediaStatus.UPLOADING,
        contentType: file.contentType,
        sizeBytes: file.sizeBytes,
      };
      const galleryMedia: NewGalleryMedia = {
        id: randomUUID(),
        galleryId: input.galleryId,
        mediaId,
        position: firstPosition + byName.indexOf(file),
      };
      return { galleryMedia, media };
    });
  }
}
