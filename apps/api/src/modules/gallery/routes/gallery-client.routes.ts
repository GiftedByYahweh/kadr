import { GalleryApiRoutes } from '@kadr/shared';
import type { FastifyPluginCallbackZod } from 'fastify-type-provider-zod';
import { GALLERY_CLIENT_RATE_LIMIT } from '../gallery.constants.ts';
import type { AddMediaCommentUseCase } from '../use-cases/add-media-comment.use-case.ts';
import type { GetClientGalleryUseCase } from '../use-cases/get-client-gallery.use-case.ts';
import type { SetMediaLikeUseCase } from '../use-cases/set-media-like.use-case.ts';
import { galleryClientRouteSchemas } from './gallery-client.schema.ts';

export interface GalleryClientRoutesOptions {
  getClientGallery: GetClientGalleryUseCase;
  setMediaLike: SetMediaLikeUseCase;
  addMediaComment: AddMediaCommentUseCase;
}

type GalleryServer = Parameters<FastifyPluginCallbackZod>[0];

export function registerClientRoutes(
  server: GalleryServer,
  options: GalleryClientRoutesOptions,
) {
  server.get(
    GalleryApiRoutes.byToken,
    {
      config: { rateLimit: GALLERY_CLIENT_RATE_LIMIT },
      schema: galleryClientRouteSchemas.byToken,
    },
    async (request) =>
      options.getClientGallery.execute({ token: request.params.token }),
  );

  server.put(
    GalleryApiRoutes.mediaLike,
    {
      config: { rateLimit: GALLERY_CLIENT_RATE_LIMIT },
      schema: galleryClientRouteSchemas.mediaLike,
    },
    async (request) =>
      options.setMediaLike.execute({
        token: request.params.token,
        galleryMediaId: request.params.mediaId,
        liked: request.body.liked,
      }),
  );

  server.post(
    GalleryApiRoutes.mediaComments,
    {
      config: { rateLimit: GALLERY_CLIENT_RATE_LIMIT },
      schema: galleryClientRouteSchemas.mediaComments,
    },
    async (request) =>
      options.addMediaComment.execute({
        token: request.params.token,
        galleryMediaId: request.params.mediaId,
        text: request.body.text,
      }),
  );
}
