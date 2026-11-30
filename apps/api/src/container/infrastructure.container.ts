import { DrizzleJobRepository } from '@common/jobs/repositories/drizzle-job.repository.ts';
import type { JobRepository } from '@common/jobs/repositories/job.repository.ts';
import { Argon2PasswordHasher } from '@common/hashing/argon2-password-hasher.ts';
import type { PasswordHasher } from '@common/hashing/password-hasher.ts';
import { DrizzleMediaRepository } from '@common/media/repositories/drizzle-media.repository.ts';
import type { MediaRepository } from '@common/media/repositories/media.repository.ts';
import type { FileStorage } from '@common/storage/file-storage.ts';
import { S3FileStorage } from '@common/storage/s3-file-storage.ts';
import { CryptoTokenService } from '@common/tokens/crypto-token-service.ts';
import type { TokenService } from '@common/tokens/token-service.ts';
import type { AppConfig } from '@config';
import { AsyncTxContext, DbProvider, UnitOfWork } from '@kadr/db';
import type { Logger } from '@kadr/shared';

export interface InfrastructureContainer {
  dbProvider: DbProvider;
  uow: UnitOfWork;
  passwordHasher: PasswordHasher;
  tokenService: TokenService;
  fileStorage: FileStorage;
  mediaRepository: MediaRepository;
  jobRepository: JobRepository;
}

export function initInfrastructure(
  config: AppConfig,
  logger: Logger,
): InfrastructureContainer {
  const txContext = new AsyncTxContext();
  const dbProvider = new DbProvider(config.db.url, txContext, logger);
  const uow = new UnitOfWork(dbProvider);
  const passwordHasher = new Argon2PasswordHasher(config.auth.passwordPepper);
  const tokenService = new CryptoTokenService();
  const fileStorage = new S3FileStorage(config.storage);
  const mediaRepository = new DrizzleMediaRepository(dbProvider);
  const jobRepository = new DrizzleJobRepository(dbProvider);

  return {
    dbProvider,
    uow,
    passwordHasher,
    tokenService,
    fileStorage,
    mediaRepository,
    jobRepository,
  };
}
