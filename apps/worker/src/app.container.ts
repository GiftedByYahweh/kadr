import { AsyncTxContext, DbProvider } from '@kadr/db';
import { JobType, type Logger } from '@kadr/shared';
import { S3FileStorage } from '@kadr/storage';
import type { WorkerConfig } from './config.ts';
import { SharpImageProcessor } from './images/sharp-image-processor.ts';
import { MediaPreviewHandler } from './jobs/handlers/media-preview.handler.ts';
import { JobRunner, type JobHandlers } from './jobs/job-runner.ts';
import { DrizzleJobRepository } from './jobs/repositories/drizzle-job.repository.ts';
import { DrizzleMediaRepository } from './media/repositories/drizzle-media.repository.ts';

export const appContainer = (config: WorkerConfig, logger: Logger) => {
  const txContext = new AsyncTxContext();
  const dbProvider = new DbProvider(config.db.url, txContext, logger);
  const fileStorage = new S3FileStorage(config.storage);
  const imageProcessor = new SharpImageProcessor();
  const jobRepository = new DrizzleJobRepository(dbProvider);
  const mediaRepository = new DrizzleMediaRepository(dbProvider);
  const mediaPreviewHandler = new MediaPreviewHandler(
    mediaRepository,
    fileStorage,
    imageProcessor,
    logger,
  );
  const handlers: JobHandlers = {
    [JobType.MEDIA_PREVIEW]: mediaPreviewHandler,
  };
  const jobRunner = new JobRunner(jobRepository, handlers, logger);

  return {
    dbProvider,
    jobRunner,
  };
};

export type AppContainer = ReturnType<typeof appContainer>;
