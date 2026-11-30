import { randomUUID } from 'node:crypto';
import { JobStatus, JobType, MediaStatus } from '@kadr/shared';
import type {
  NewJob,
  JobRepository,
} from '@common/jobs/repositories/job.repository.ts';
import type { Media } from '@common/media/entities/media.entity.ts';
import type { MediaRepository } from '@common/media/repositories/media.repository.ts';
import { mediaStorageKeys } from '@common/storage/media-storage-keys.ts';
import type { UseCase } from '@common/use-case/use-case.ts';
import type { UnitOfWork } from '@kadr/db';

export interface QueueMediaPreviewsInput {
  media: Media[];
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
      const mediaIds = input.media.map((item) => item.id);
      const processingIds = await this.mediaRepository.updateStatusFrom({
        ids: mediaIds,
        from: MediaStatus.UPLOADING,
        to: MediaStatus.PROCESSING,
      });
      if (processingIds.length === 0) return;

      const processing = input.media.filter((item) =>
        processingIds.includes(item.id),
      );
      const jobs = QueueMediaPreviewsUseCase.buildJobs(processing);
      await this.jobRepository.createMany({ items: jobs });
    });
  }

  private static buildJobs(media: Media[]): NewJob[] {
    return media.map((item) => {
      const payload = {
        mediaId: item.id,
        previewKey: mediaStorageKeys.preview(item.storageKey),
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
