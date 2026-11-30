import {
  confirmMediaUploadsRequestSchema,
  createGalleryRequestSchema,
  deleteGalleryQuerySchema,
  galleryIdParamsSchema,
  galleryMediaParamsSchema,
  listGalleryMediaQuerySchema,
  listGalleriesQuerySchema,
  restoreGalleryRequestSchema,
  setGalleryCoverRequestSchema,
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
  setCover: {
    params: galleryIdParamsSchema,
    body: setGalleryCoverRequestSchema,
  },
  mediaOriginal: { params: galleryMediaParamsSchema },
  confirmMediaUploads: {
    params: galleryIdParamsSchema,
    body: confirmMediaUploadsRequestSchema,
  },
};
