import { API_PREFIX } from './system.ts';

export const GALLERY_API_PREFIX = `${API_PREFIX}/gallery`;

const GALLERY_BY_TOKEN = `${GALLERY_API_PREFIX}/:token`;
const GALLERY_MEDIA = `${GALLERY_API_PREFIX}/media/:mediaId`;

export const GalleryApiRoutes = {
    byToken: GALLERY_BY_TOKEN,
    mediaLike: `${GALLERY_MEDIA}/like`,
    mediaComments: `${GALLERY_MEDIA}/comments`,
} as const;
