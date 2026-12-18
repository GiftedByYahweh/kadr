import {
  addMediaCommentRequestSchema,
  galleryClientMediaParamsSchema,
  galleryTokenParamsSchema,
  setMediaLikeRequestSchema,
} from '@kadr/shared';

export const galleryClientRouteSchemas = {
  byToken: { params: galleryTokenParamsSchema },
  mediaLike: {
    params: galleryClientMediaParamsSchema,
    body: setMediaLikeRequestSchema,
  },
  mediaComments: {
    params: galleryClientMediaParamsSchema,
    body: addMediaCommentRequestSchema,
  },
};
