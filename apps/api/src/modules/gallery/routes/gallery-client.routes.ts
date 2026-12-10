import { GalleryApiRoutes } from "@kadr/shared";
import type { FastifyPluginCallbackZod } from "fastify-type-provider-zod";
import type { GetClientGalleryUseCase } from '../use-cases/get-client-gallery.use-case.ts';
import type { ToggleMediaUseCase } from "../use-cases/toggle-media-like.use-case.ts";
import type { AddMediaCommentUseCase } from '../use-cases/add-media-comment.use-case.ts';
import { galleryClientRouteSchemas } from './gallery-client.schema.ts';

export interface GalleryClientRoutesOptions {
    getClientGallery: GetClientGalleryUseCase;
    toggleMediaLike: ToggleMediaUseCase;
    addMediaComment: AddMediaCommentUseCase;
}

type GalleryServer = Parameters<FastifyPluginCallbackZod>[0];

export function galleryClientRoutes(
    options: GalleryClientRoutesOptions,
): FastifyPluginCallbackZod {
    return (server, _pluginOptions, done) => {
        registerGalleryRoutes(server, options);
        registerLikeRoutes(server, options);
        registerCommentRoutes(server, options);
        done();
    }
}

function registerGalleryRoutes(
    server: GalleryServer,
    options: GalleryClientRoutesOptions,
) {
    server.get(
        GalleryApiRoutes.byToken,
        { schema: galleryClientRouteSchemas.byToken },
        async (request) => 
            options.getClientGallery.execute({ token: request.params.token }),
    );
}

function registerLikeRoutes(
    server: GalleryServer,
    options: GalleryClientRoutesOptions,
) {
    server.post(
        GalleryApiRoutes.mediaLike,
        { schema: galleryClientRouteSchemas.mediaLike },
        async (request) => {
            const { token, mediaId } = request.params;
            return options.toggleMediaLike.execute({ token, mediaId });
        },
    );
}

function registerCommentRoutes(
    server: GalleryServer,
    options: GalleryClientRoutesOptions,
) {
    server.post(
        GalleryApiRoutes.mediaComments,
        { schema: galleryClientRouteSchemas.mediaComments },
        async (request) => {
            const { token, mediaId } = request.params;
            return options.addMediaComment.execute({ 
                token, 
                mediaId, 
                ...request.body, 
                visitorIp:request.ip 
            });
        },
    );
}