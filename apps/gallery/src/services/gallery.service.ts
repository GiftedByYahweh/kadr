import {
  DomainErrorCode,
  GalleryApiRoutes,
  type AddMediaCommentRequest,
  type ClientGalleryDto,
  type GalleryCommentDto,
  type SetMediaLikeRequest,
} from '@kadr/shared';
import { http, unwrapResponse, type ErrorMessages } from '@kadr/shared/http';

const TOKEN_PARAM = ':token';
const MEDIA_ID_PARAM = ':mediaId';

const GALLERY_ERROR_MESSAGES: ErrorMessages = {
  [DomainErrorCode.GALLERY_NOT_FOUND]: 'Галерею не знайдено',
  [DomainErrorCode.GALLERY_EXPIRED]: 'Доступ до галереї закінчився',
  [DomainErrorCode.GALLERY_MEDIA_NOT_FOUND]: 'Фото не знайдено',
};

export interface MediaTarget {
  token: string;
  mediaId: string;
}

function mediaUrl(route: string, target: MediaTarget): string {
  return route
    .replace(TOKEN_PARAM, target.token)
    .replace(MEDIA_ID_PARAM, target.mediaId);
}

export function readGalleryToken(): string {
  const segments = window.location.pathname.split('/').filter(Boolean);
  return segments.at(-1) ?? '';
}

export async function fetchGallery(token: string): Promise<ClientGalleryDto> {
  const url = GalleryApiRoutes.byToken.replace(TOKEN_PARAM, token);
  const response = await http.get<ClientGalleryDto>(url);
  return unwrapResponse(response, GALLERY_ERROR_MESSAGES);
}

export async function setMediaLike(
  target: MediaTarget,
  body: SetMediaLikeRequest,
): Promise<void> {
  const url = mediaUrl(GalleryApiRoutes.mediaLike, target);
  const response = await http.put<null>(url, body);
  unwrapResponse(response, GALLERY_ERROR_MESSAGES);
}

export async function addMediaComment(
  target: MediaTarget,
  body: AddMediaCommentRequest,
): Promise<GalleryCommentDto> {
  const url = mediaUrl(GalleryApiRoutes.mediaComments, target);
  const response = await http.post<GalleryCommentDto>(url, body);
  return unwrapResponse(response, GALLERY_ERROR_MESSAGES);
}
