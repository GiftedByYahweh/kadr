import {
  MediaStatus,
  mediaPreviewJobPayloadSchema,
  type Logger,
} from '@kadr/shared';
import type { FileStorage } from '@kadr/storage';
import type { ImageProcessor } from '@images/image-processor.ts';
import type { MediaRepository } from '@media/repositories/media.repository.ts';
import type { Job } from '../entities/job.entity.ts';
import type { JobHandler } from './job-handler.ts';

export class MediaPreviewHandler implements JobHandler {
  constructor(
    private readonly mediaRepository: MediaRepository,
    private readonly fileStorage: FileStorage,
    private readonly imageProcessor: ImageProcessor,
    private readonly logger: Logger,
  ) {}

  async handle(job: Job): Promise<void> {
    const payload = mediaPreviewJobPayloadSchema.parse(job.payload);
    const media = await this.mediaRepository.findById({
      id: payload.mediaId,
    });
    if (!media) {
      this.logger.info('Jobs', `Media ${payload.mediaId} is gone, skipping`);
      return;
    }
    if (media.status !== MediaStatus.PROCESSING) {
      this.logger.info(
        'Jobs',
        `Media ${media.id} is ${media.status}, skipping preview`,
      );
      return;
    }

    const original = await this.fileStorage.get(media.storageKey);
    const preview = await this.imageProcessor.toPreview(original);
    await this.fileStorage.put({
      key: payload.previewKey,
      body: preview.data,
      contentType: preview.contentType,
    });
    await this.mediaRepository.update({
      id: media.id,
      status: MediaStatus.READY,
      previewKey: payload.previewKey,
      width: preview.width,
      height: preview.height,
    });
  }

  async fail(job: Job): Promise<void> {
    const payload = mediaPreviewJobPayloadSchema.parse(job.payload);
    await this.mediaRepository.update({
      id: payload.mediaId,
      status: MediaStatus.FAILED,
    });
  }
}
