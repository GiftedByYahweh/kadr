import {
  confirmMediaUploadsRequestSchema,
  createGalleryRequestSchema,
  deleteGalleryMediaRequestSchema,
  deleteGalleryQuerySchema,
  galleryIdParamsSchema,
  galleryMediaParamsSchema,
  listGalleryMediaQuerySchema,
  moveGalleryMediaRequestSchema,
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
  deleteMedia: {
    params: galleryIdParamsSchema,
    body: deleteGalleryMediaRequestSchema,
  },
  moveMedia: {
    params: galleryMediaParamsSchema,
    body: moveGalleryMediaRequestSchema,
  },
  mediaOriginal: { params: galleryMediaParamsSchema },
  mediaComments: { params: galleryMediaParamsSchema },
  confirmMediaUploads: {
    params: galleryIdParamsSchema,
    body: confirmMediaUploadsRequestSchema,
  },
};
