import {
  confirmMediaUploadsRequestSchema,
  createGalleryRequestSchema,
  deleteGalleryQuerySchema,
  galleryIdParamsSchema,
  listGalleryMediaQuerySchema,
  listGalleriesQuerySchema,
  restoreGalleryRequestSchema,
  startMediaUploadsRequestSchema,
  updateGalleryRequestSchema,
} from '@kadr/shared';

export const galleryRouteSchemas = {
  list: { querystring: listGalleriesQuerySchema },
  byId: { params: galleryIdParamsSchema },
  create: { body: createGalleryRequestSchema },
  update: { params: galleryIdParamsSchema, body: updateGalleryRequestSchema },
  restore: { params: galleryIdParamsSchema, body: restoreGalleryRequestSchema },
  delete: {
    params: galleryIdParamsSchema,
    querystring: deleteGalleryQuerySchema,
  },
  startMediaUploads: {
    params: galleryIdParamsSchema,
    body: startMediaUploadsRequestSchema,
  },
  listMedia: {
    params: galleryIdParamsSchema,
    querystring: listGalleryMediaQuerySchema,
  },
  confirmMediaUploads: {
    params: galleryIdParamsSchema,
    body: confirmMediaUploadsRequestSchema,
  },
};
