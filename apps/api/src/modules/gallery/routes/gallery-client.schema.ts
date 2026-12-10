import {
  galleryTokenParamsSchema,
  galleryClientMediaParamsSchema,
  addMediaCommentRequestSchema,
} from '@kadr/shared';

export const galleryClientRouteSchemas = {
  byToken: { params: galleryTokenParamsSchema },
  mediaLike: { params: galleryClientMediaParamsSchema },
  mediaComments: {
    params: galleryClientMediaParamsSchema,
    body: addMediaCommentRequestSchema,
  },
};