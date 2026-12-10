import type { AppConfig } from '@config';
import type { AuthGuard } from '@modules/auth/index.ts';
import {
  ConfirmMediaUploadsUseCase,
  CountGalleriesUseCase,
  CreateGalleryMediaUseCase,
  CreateGalleryUseCase,
  DeleteGalleryMediaUseCase,
  DeleteGalleryUseCase,
  DrizzleGalleryCommentRepository,
  DrizzleGalleryMediaRepository,
  DrizzleGalleryRepository,
  galleryRoutes,
  GetGalleryUseCase,
  GetLikedMediaNamesUseCase,
  GetMediaOriginalUseCase,
  ListGalleriesUseCase,
  ListGalleryMediaUseCase,
  ListMediaCommentsUseCase,
  MoveGalleryMediaUseCase,
  QueueMediaPreviewsUseCase,
  RegenerateShareTokenUseCase,
  RestoreGalleryUseCase,
  SetGalleryCoverUseCase,
  StartMediaUploadsUseCase,
  TrashGalleryUseCase,
  UpdateGalleryUseCase,
  galleryClientRoutes,
  ResolveGalleryAccessUseCase,
  GetClientGalleryUseCase,
  ToggleMediaUseCase,
  AddMediaCommentUseCase,
} from '@modules/gallery/index.ts';
import type {
  GalleryMediaRepository,
  GalleryRepository,
} from '@modules/gallery/index.ts';
import type { InfrastructureContainer } from './infrastructure.container.ts';
import type { GalleryCommentRepository } from '@modules/gallery/repositories/gallery-comment.repository.ts';

function initUploadUseCases(
  infrastructure: InfrastructureContainer,
  galleryRepository: GalleryRepository,
  galleryMediaRepository: GalleryMediaRepository,
) {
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
  return { startMediaUploads, confirmMediaUploads };
}

function initMediaUseCases(
  infrastructure: InfrastructureContainer,
  galleryRepository: GalleryRepository,
  galleryMediaRepository: GalleryMediaRepository,
) {
  const listGalleryMedia = new ListGalleryMediaUseCase(
    galleryRepository,
    galleryMediaRepository,
    infrastructure.fileStorage,
  );
  const getMediaOriginal = new GetMediaOriginalUseCase(
    galleryRepository,
    galleryMediaRepository,
    infrastructure.fileStorage,
  );
  const setGalleryCover = new SetGalleryCoverUseCase(
    galleryRepository,
    galleryMediaRepository,
    infrastructure.uow,
  );
  const deleteGalleryMedia = new DeleteGalleryMediaUseCase(
    galleryRepository,
    galleryMediaRepository,
    infrastructure.mediaRepository,
    infrastructure.fileStorage,
    infrastructure.logger,
  );
  const moveGalleryMedia = new MoveGalleryMediaUseCase(
    galleryRepository,
    galleryMediaRepository,
  );
  const getLikedMediaNames = new GetLikedMediaNamesUseCase(
    galleryRepository,
    galleryMediaRepository,
  );
  const galleryCommentRepository = new DrizzleGalleryCommentRepository(
    infrastructure.dbProvider,
  );
  const listMediaComments = new ListMediaCommentsUseCase(
    galleryRepository,
    galleryMediaRepository,
    galleryCommentRepository,
  );
  return {
    listGalleryMedia,
    getMediaOriginal,
    setGalleryCover,
    deleteGalleryMedia,
    moveGalleryMedia,
    getLikedMediaNames,
    listMediaComments,
  };
}

function initReadUseCases(
  config: AppConfig,
  infrastructure: InfrastructureContainer,
  galleryRepository: GalleryRepository,
) {
  const listGalleries = new ListGalleriesUseCase(
    galleryRepository,
    infrastructure.fileStorage,
  );
  const countGalleries = new CountGalleriesUseCase(galleryRepository);
  const getGallery = new GetGalleryUseCase(
    galleryRepository,
    config.gallery.url,
    infrastructure.fileStorage,
  );
  return { listGalleries, countGalleries, getGallery };
}

function initSettingsUseCases(
  config: AppConfig,
  infrastructure: InfrastructureContainer,
  galleryRepository: GalleryRepository,
) {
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
  return { createGallery, updateGallery, regenerateShareToken };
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

export function initClientUseCases(
  infrastructure: InfrastructureContainer,
  galleryRepository: GalleryRepository,
  galleryMediaRepository: GalleryMediaRepository,
  galleryCommentRepository: GalleryCommentRepository,
) {
  const resolveGalleryAccess = new ResolveGalleryAccessUseCase(galleryRepository);
  const getClientGalleryUseCase = new GetClientGalleryUseCase(
    galleryRepository,
    galleryMediaRepository,
    galleryCommentRepository,
    infrastructure.fileStorage,
  );
  const toggleMediaUseCase = new ToggleMediaUseCase(
    resolveGalleryAccess,
    galleryMediaRepository,
  );
  const addMediaCommentUseCase = new AddMediaCommentUseCase(
    resolveGalleryAccess,
    galleryCommentRepository,
    galleryMediaRepository,
  )

  return { getClientGalleryUseCase, toggleMediaUseCase, addMediaCommentUseCase }
}

export function initGalleryContainer(
  config: AppConfig,
  infrastructure: InfrastructureContainer,
  authGuard: AuthGuard,
) {
  const { dbProvider } = infrastructure;
  const galleryRepository = new DrizzleGalleryRepository(dbProvider);
  const galleryMediaRepository = new DrizzleGalleryMediaRepository(dbProvider);
  const galleryCommentRepository = new DrizzleGalleryCommentRepository(dbProvider);
  const client = initClientUseCases(
  infrastructure,
  galleryRepository,
  galleryMediaRepository,
  galleryCommentRepository,
);
  const read = initReadUseCases(config, infrastructure, galleryRepository);
  const settings = initSettingsUseCases(
    config,
    infrastructure,
    galleryRepository,
  );
  const trash = initTrashUseCases(config, infrastructure, galleryRepository);
  const uploads = initUploadUseCases(
    infrastructure,
    galleryRepository,
    galleryMediaRepository,
  );
  const media = initMediaUseCases(
    infrastructure,
    galleryRepository,
    galleryMediaRepository,
  );
  const adminRoutes = galleryRoutes({
    listGalleries: read.listGalleries,
    countGalleries: read.countGalleries,
    getGallery: read.getGallery,
    createGallery: settings.createGallery,
    updateGallery: settings.updateGallery,
    regenerateShareToken: settings.regenerateShareToken,
    trashGallery: trash.trashGallery,
    restoreGallery: trash.restoreGallery,
    deleteGallery: trash.deleteGallery,
    startMediaUploads: uploads.startMediaUploads,
    confirmMediaUploads: uploads.confirmMediaUploads,
    listGalleryMedia: media.listGalleryMedia,
    getMediaOriginal: media.getMediaOriginal,
    setGalleryCover: media.setGalleryCover,
    deleteGalleryMedia: media.deleteGalleryMedia,
    moveGalleryMedia: media.moveGalleryMedia,
    getLikedMediaNames: media.getLikedMediaNames,
    listMediaComments: media.listMediaComments,
    authGuard,
  });

  const clientRoutes = galleryClientRoutes({
    getClientGallery: client.getClientGalleryUseCase,
    toggleMediaLike: client.toggleMediaUseCase,
    addMediaComment: client.addMediaCommentUseCase,
  });

  return { adminRoutes, clientRoutes };
}
