import type { AppConfig } from '@config';
import type { AuthGuard } from '@modules/auth/index.ts';
import {
  ConfirmMediaUploadsUseCase,
  CountGalleriesUseCase,
  CreateGalleryMediaUseCase,
  CreateGalleryUseCase,
  DeleteGalleryUseCase,
  DrizzleGalleryMediaRepository,
  DrizzleGalleryRepository,
  galleryRoutes,
  GetGalleryUseCase,
  ListGalleriesUseCase,
  ListGalleryMediaUseCase,
  QueueMediaPreviewsUseCase,
  RegenerateShareTokenUseCase,
  RestoreGalleryUseCase,
  StartMediaUploadsUseCase,
  TrashGalleryUseCase,
  UpdateGalleryUseCase,
} from '@modules/gallery/index.ts';
import type { GalleryRepository } from '@modules/gallery/index.ts';
import type { InfrastructureContainer } from './infrastructure.container.ts';

function initMediaUseCases(
  infrastructure: InfrastructureContainer,
  galleryRepository: GalleryRepository,
) {
  const galleryMediaRepository = new DrizzleGalleryMediaRepository(
    infrastructure.dbProvider,
  );

  const createGalleryMedia = new CreateGalleryMediaUseCase(
    galleryMediaRepository,
    infrastructure.mediaRepository,
    infrastructure.uow,
  );
  const startMediaUploads = new StartMediaUploadsUseCase(
    galleryRepository,
    createGalleryMedia,
    infrastructure.fileStorage,
  );
  const queueMediaPreviews = new QueueMediaPreviewsUseCase(
    infrastructure.mediaRepository,
    infrastructure.jobRepository,
    infrastructure.uow,
  );
  const confirmMediaUploads = new ConfirmMediaUploadsUseCase(
    galleryRepository,
    galleryMediaRepository,
    queueMediaPreviews,
    infrastructure.fileStorage,
  );
  const listGalleryMedia = new ListGalleryMediaUseCase(
    galleryRepository,
    galleryMediaRepository,
    infrastructure.fileStorage,
  );
  return { startMediaUploads, confirmMediaUploads, listGalleryMedia };
}

function initTrashUseCases(
  config: AppConfig,
  infrastructure: InfrastructureContainer,
  galleryRepository: GalleryRepository,
) {
  const trashGallery = new TrashGalleryUseCase(
    galleryRepository,
    config.gallery.url,
  );
  const restoreGallery = new RestoreGalleryUseCase(
    galleryRepository,
    config.gallery.url,
  );
  const deleteGallery = new DeleteGalleryUseCase(
    galleryRepository,
    infrastructure.mediaRepository,
    infrastructure.uow,
    infrastructure.fileStorage,
  );
  return { trashGallery, restoreGallery, deleteGallery };
}

export function initGalleryContainer(
  config: AppConfig,
  infrastructure: InfrastructureContainer,
  authGuard: AuthGuard,
) {
  const galleryRepository = new DrizzleGalleryRepository(
    infrastructure.dbProvider,
  );

  const listGalleries = new ListGalleriesUseCase(galleryRepository);
  const countGalleries = new CountGalleriesUseCase(galleryRepository);
  const getGallery = new GetGalleryUseCase(
    galleryRepository,
    config.gallery.url,
  );
  const createGallery = new CreateGalleryUseCase(
    galleryRepository,
    infrastructure.tokenService,
    config.gallery.url,
  );
  const updateGallery = new UpdateGalleryUseCase(
    galleryRepository,
    config.gallery.url,
  );
  const regenerateShareToken = new RegenerateShareTokenUseCase(
    galleryRepository,
    infrastructure.tokenService,
    config.gallery.url,
  );
  const { trashGallery, restoreGallery, deleteGallery } = initTrashUseCases(
    config,
    infrastructure,
    galleryRepository,
  );

  const { startMediaUploads, confirmMediaUploads, listGalleryMedia } =
    initMediaUseCases(infrastructure, galleryRepository);

  const routes = galleryRoutes({
    listGalleries,
    countGalleries,
    getGallery,
    createGallery,
    updateGallery,
    regenerateShareToken,
    trashGallery,
    restoreGallery,
    deleteGallery,
    startMediaUploads,
    confirmMediaUploads,
    listGalleryMedia,
    authGuard,
  });

  return { routes };
}
