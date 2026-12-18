import { AdminApiRoutes } from '@kadr/shared';
import type { FastifyPluginCallbackZod } from 'fastify-type-provider-zod';
import { AuthGuard } from '@modules/auth/index.ts';
import {
  MEDIA_UPLOAD_CONFIRM_RATE_LIMIT,
  MEDIA_UPLOAD_START_RATE_LIMIT,
} from '../gallery.constants.ts';
import type { ConfirmMediaUploadsUseCase } from '../use-cases/confirm-media-uploads.use-case.ts';
import type { CountGalleriesUseCase } from '../use-cases/count-galleries.use-case.ts';
import type { CreateGalleryUseCase } from '../use-cases/create-gallery.use-case.ts';
import type { DeleteGalleryUseCase } from '../use-cases/delete-gallery.use-case.ts';
import type { GetMediaOriginalUseCase } from '../use-cases/get-media-original.use-case.ts';
import type { DeleteGalleryMediaUseCase } from '../use-cases/delete-gallery-media.use-case.ts';
import type { ListMediaCommentsUseCase } from '../use-cases/list-media-comments.use-case.ts';
import type { GetLikedMediaNamesUseCase } from '../use-cases/get-liked-media-names.use-case.ts';
import type { MoveGalleryMediaUseCase } from '../use-cases/move-gallery-media.use-case.ts';
import type { SetGalleryCoverUseCase } from '../use-cases/set-gallery-cover.use-case.ts';
import type { ListGalleryMediaUseCase } from '../use-cases/list-gallery-media.use-case.ts';
import type { GetGalleryUseCase } from '../use-cases/get-gallery.use-case.ts';
import type { ListGalleriesUseCase } from '../use-cases/list-galleries.use-case.ts';
import type { RegenerateShareTokenUseCase } from '../use-cases/regenerate-share-token.use-case.ts';
import type { StartMediaUploadsUseCase } from '../use-cases/start-media-uploads.use-case.ts';
import type { RestoreGalleryUseCase } from '../use-cases/restore-gallery.use-case.ts';
import type { TrashGalleryUseCase } from '../use-cases/trash-gallery.use-case.ts';
import type { UpdateGalleryUseCase } from '../use-cases/update-gallery.use-case.ts';
import {
  type GalleryClientRoutesOptions,
  registerClientRoutes,
} from './gallery-client.routes.ts';
import { galleryRouteSchemas } from './gallery.schema.ts';

export interface GalleryRoutesOptions extends GalleryClientRoutesOptions {
  listGalleries: ListGalleriesUseCase;
  countGalleries: CountGalleriesUseCase;
  getGallery: GetGalleryUseCase;
  createGallery: CreateGalleryUseCase;
  updateGallery: UpdateGalleryUseCase;
  regenerateShareToken: RegenerateShareTokenUseCase;
  trashGallery: TrashGalleryUseCase;
  restoreGallery: RestoreGalleryUseCase;
  deleteGallery: DeleteGalleryUseCase;
  startMediaUploads: StartMediaUploadsUseCase;
  confirmMediaUploads: ConfirmMediaUploadsUseCase;
  listGalleryMedia: ListGalleryMediaUseCase;
  getMediaOriginal: GetMediaOriginalUseCase;
  setGalleryCover: SetGalleryCoverUseCase;
  deleteGalleryMedia: DeleteGalleryMediaUseCase;
  moveGalleryMedia: MoveGalleryMediaUseCase;
  getLikedMediaNames: GetLikedMediaNamesUseCase;
  listMediaComments: ListMediaCommentsUseCase;
  authGuard: AuthGuard;
}

type GalleryServer = Parameters<FastifyPluginCallbackZod>[0];
type Guard = AuthGuard['handle'];

export function galleryRoutes(
  options: GalleryRoutesOptions,
): FastifyPluginCallbackZod {
  const guard = options.authGuard.handle.bind(options.authGuard);

  return (server, _pluginOptions, done) => {
    registerReadRoutes(server, options, guard);
    registerSettingsRoutes(server, options, guard);
    registerTrashRoutes(server, options, guard);
    registerUploadRoutes(server, options, guard);
    registerMediaRoutes(server, options, guard);
    registerMediaEditRoutes(server, options, guard);
    registerMediaOrderRoutes(server, options, guard);
    registerSelectionRoutes(server, options, guard);
    registerClientRoutes(server, options);
    done();
  };
}

function registerReadRoutes(
  server: GalleryServer,
  options: GalleryRoutesOptions,
  guard: Guard,
) {
  server.get(
    AdminApiRoutes.galleries.list,
    { onRequest: guard, schema: galleryRouteSchemas.list },
    async (request) => {
      const auth = AuthGuard.getAuth(request);
      return options.listGalleries.execute({
        ...request.query,
        userId: auth.userId,
      });
    },
  );

  server.get(
    AdminApiRoutes.galleries.counts,
    { onRequest: guard },
    async (request) => {
      const auth = AuthGuard.getAuth(request);
      return options.countGalleries.execute({ userId: auth.userId });
    },
  );

  server.get(
    AdminApiRoutes.galleries.byId,
    { onRequest: guard, schema: galleryRouteSchemas.byId },
    async (request) => {
      const auth = AuthGuard.getAuth(request);
      return options.getGallery.execute({
        id: request.params.id,
        userId: auth.userId,
      });
    },
  );
}

function registerSettingsRoutes(
  server: GalleryServer,
  options: GalleryRoutesOptions,
  guard: Guard,
) {
  server.post(
    AdminApiRoutes.galleries.list,
    { onRequest: guard, schema: galleryRouteSchemas.create },
    async (request) => {
      const auth = AuthGuard.getAuth(request);
      return options.createGallery.execute({
        ...request.body,
        userId: auth.userId,
      });
    },
  );

  server.patch(
    AdminApiRoutes.galleries.byId,
    { onRequest: guard, schema: galleryRouteSchemas.update },
    async (request) => {
      const auth = AuthGuard.getAuth(request);
      return options.updateGallery.execute({
        ...request.body,
        id: request.params.id,
        userId: auth.userId,
      });
    },
  );

  server.post(
    AdminApiRoutes.galleries.shareToken,
    { onRequest: guard, schema: galleryRouteSchemas.byId },
    async (request) => {
      const auth = AuthGuard.getAuth(request);
      return options.regenerateShareToken.execute({
        id: request.params.id,
        userId: auth.userId,
      });
    },
  );
}

function registerTrashRoutes(
  server: GalleryServer,
  options: GalleryRoutesOptions,
  guard: Guard,
) {
  server.post(
    AdminApiRoutes.galleries.trash,
    { onRequest: guard, schema: galleryRouteSchemas.byId },
    async (request) => {
      const auth = AuthGuard.getAuth(request);
      return options.trashGallery.execute({
        id: request.params.id,
        userId: auth.userId,
      });
    },
  );

  server.post(
    AdminApiRoutes.galleries.restore,
    { onRequest: guard, schema: galleryRouteSchemas.restore },
    async (request) => {
      const auth = AuthGuard.getAuth(request);
      return options.restoreGallery.execute({
        ...request.body,
        id: request.params.id,
        userId: auth.userId,
      });
    },
  );

  server.delete(
    AdminApiRoutes.galleries.byId,
    { onRequest: guard, schema: galleryRouteSchemas.delete },
    async (request) => {
      const auth = AuthGuard.getAuth(request);
      await options.deleteGallery.execute({
        ...request.query,
        id: request.params.id,
        userId: auth.userId,
      });
      return null;
    },
  );
}

function registerUploadRoutes(
  server: GalleryServer,
  options: GalleryRoutesOptions,
  guard: Guard,
) {
  server.post(
    AdminApiRoutes.galleries.mediaUploads,
    {
      onRequest: guard,
      schema: galleryRouteSchemas.startMediaUploads,
      config: { rateLimit: MEDIA_UPLOAD_START_RATE_LIMIT },
    },
    async (request) => {
      const auth = AuthGuard.getAuth(request);
      return options.startMediaUploads.execute({
        galleryId: request.params.id,
        userId: auth.userId,
        files: request.body.files,
      });
    },
  );

  server.post(
    AdminApiRoutes.galleries.media,
    {
      onRequest: guard,
      schema: galleryRouteSchemas.confirmMediaUploads,
      config: { rateLimit: MEDIA_UPLOAD_CONFIRM_RATE_LIMIT },
    },
    async (request) => {
      const auth = AuthGuard.getAuth(request);
      await options.confirmMediaUploads.execute({
        galleryId: request.params.id,
        userId: auth.userId,
        mediaIds: request.body.mediaIds,
      });
      return null;
    },
  );
}

function registerMediaRoutes(
  server: GalleryServer,
  options: GalleryRoutesOptions,
  guard: Guard,
) {
  server.get(
    AdminApiRoutes.galleries.media,
    { onRequest: guard, schema: galleryRouteSchemas.listMedia },
    async (request) => {
      const auth = AuthGuard.getAuth(request);
      return options.listGalleryMedia.execute({
        galleryId: request.params.id,
        userId: auth.userId,
        limit: request.query.limit,
        cursor: request.query.cursor,
        liked: request.query.liked,
      });
    },
  );

  server.get(
    AdminApiRoutes.galleries.mediaOriginal,
    { onRequest: guard, schema: galleryRouteSchemas.mediaOriginal },
    async (request) => {
      const auth = AuthGuard.getAuth(request);
      return options.getMediaOriginal.execute({
        galleryId: request.params.id,
        galleryMediaId: request.params.mediaId,
        userId: auth.userId,
      });
    },
  );
}

function registerMediaEditRoutes(
  server: GalleryServer,
  options: GalleryRoutesOptions,
  guard: Guard,
) {
  server.put(
    AdminApiRoutes.galleries.cover,
    { onRequest: guard, schema: galleryRouteSchemas.setCover },
    async (request) => {
      const auth = AuthGuard.getAuth(request);
      await options.setGalleryCover.execute({
        galleryId: request.params.id,
        galleryMediaId: request.body.mediaId,
        userId: auth.userId,
      });
      return null;
    },
  );
  server.delete(
    AdminApiRoutes.galleries.media,
    { onRequest: guard, schema: galleryRouteSchemas.deleteMedia },
    async (request) => {
      const auth = AuthGuard.getAuth(request);
      await options.deleteGalleryMedia.execute({
        galleryId: request.params.id,
        galleryMediaIds: request.body.mediaIds,
        userId: auth.userId,
      });
      return null;
    },
  );
}

function registerMediaOrderRoutes(
  server: GalleryServer,
  options: GalleryRoutesOptions,
  guard: Guard,
) {
  server.patch(
    AdminApiRoutes.galleries.mediaPosition,
    { onRequest: guard, schema: galleryRouteSchemas.moveMedia },
    async (request) => {
      const auth = AuthGuard.getAuth(request);
      await options.moveGalleryMedia.execute({
        galleryId: request.params.id,
        galleryMediaId: request.params.mediaId,
        afterGalleryMediaId: request.body.afterMediaId,
        userId: auth.userId,
      });
      return null;
    },
  );
}

function registerSelectionRoutes(
  server: GalleryServer,
  options: GalleryRoutesOptions,
  guard: Guard,
) {
  server.get(
    AdminApiRoutes.galleries.likedMediaNames,
    { onRequest: guard, schema: galleryRouteSchemas.byId },
    async (request) => {
      const auth = AuthGuard.getAuth(request);
      return options.getLikedMediaNames.execute({
        galleryId: request.params.id,
        userId: auth.userId,
      });
    },
  );
  server.get(
    AdminApiRoutes.galleries.mediaComments,
    { onRequest: guard, schema: galleryRouteSchemas.mediaComments },
    async (request) => {
      const auth = AuthGuard.getAuth(request);
      return options.listMediaComments.execute({
        galleryId: request.params.id,
        galleryMediaId: request.params.mediaId,
        userId: auth.userId,
      });
    },
  );
}
