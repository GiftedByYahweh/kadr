import { randomUUID } from 'node:crypto';
import { JobStatus, JobType, MediaStatus } from '@kadr/shared';
import type {
  CreateJobData,
  JobRepository,
} from '@common/jobs/repositories/job.repository.ts';
import type { MediaRepository } from '@common/media/repositories/media.repository.ts';
import {
  MediaArea,
  mediaStorageKeys,
} from '@common/storage/media-storage-keys.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import type { UnitOfWork } from '@kadr/db';

export interface QueueMediaPreviewsInput {
  galleryId: string;
  userId: string;
  mediaIds: string[];
}

export class QueueMediaPreviewsUseCase implements UseCase<
  QueueMediaPreviewsInput,
  void
> {
  constructor(
    private readonly mediaRepository: MediaRepository,
    private readonly jobRepository: JobRepository,
    private readonly uow: UnitOfWork,
  ) {}

  execute(input: QueueMediaPreviewsInput) {
    return this.uow.run(async () => {
      const processingIds = await this.mediaRepository.updateStatusFrom({
        ids: input.mediaIds,
        from: MediaStatus.UPLOADING,
        to: MediaStatus.PROCESSING,
      });
      if (processingIds.length === 0) return;

      const jobs = QueueMediaPreviewsUseCase.buildJobs(input, processingIds);
      await this.jobRepository.createMany(jobs);
    });
  }

  private static buildJobs(
    input: QueueMediaPreviewsInput,
    mediaIds: string[],
  ): CreateJobData[] {
    const prefix = mediaStorageKeys.areaPrefix(
      input.userId,
      MediaArea.GALLERIES,
      input.galleryId,
    );
    return mediaIds.map((mediaId) => {
      const payload = {
        mediaId,
        previewKey: mediaStorageKeys.preview(prefix, mediaId),
      };
      return {
        id: randomUUID(),
        type: JobType.MEDIA_PREVIEW,
        payload,
        status: JobStatus.PENDING,
      };
    });
  }
}
