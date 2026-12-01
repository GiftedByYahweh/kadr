import {
  AdminApiRoutes,
  DomainErrorCode,
  type AdminGalleryCountsDto,
  type AdminGalleryCommentDto,
  type AdminGalleryDto,
  type AdminGalleryListPageDto,
  type AdminGalleryMediaDto,
  type CursorPageDto,
  type LikedMediaNamesDto,
  type MediaOriginalDto,
  type MediaUploadTargetDto,
  type ApiResponse,
} from '@kadr/shared';
import { http } from '@kadr/shared/http';
import { GENERIC_ERROR_MESSAGE } from '@/shared/services/error-messages.ts';
import type {
  ConfirmMediaUploadsInput,
  DeleteGalleryInput,
  DeleteGalleryMediaInput,
  GalleryMediaInput,
  MoveGalleryMediaInput,
  GalleryMediaQuery,
  GalleryListQuery,
  GallerySettingsInput,
  RestoreGalleryInput,
  StartMediaUploadsInput,
  UpdateGalleryInput,
} from './galleries.types.ts';

const ID_PARAM = ':id';
const MEDIA_ID_PARAM = ':mediaId';

const GALLERY_ERROR_MESSAGES: Partial<Record<number, string>> = {
  [DomainErrorCode.GALLERY_NOT_FOUND]: 'Галерею не знайдено',
  [DomainErrorCode.GALLERY_TRASHED]: 'Галерея в кошику',
  [DomainErrorCode.GALLERY_RESTORE_NEEDS_EXPIRY]:
    'Доступ уже закінчився, оберіть новий термін',
  [DomainErrorCode.GALLERY_TITLE_MISMATCH]: 'Назва не збігається',
  [DomainErrorCode.GALLERY_EXPIRY_IN_PAST]: 'Дата доступу вже минула',
  [DomainErrorCode.GALLERY_MEDIA_NOT_FOUND]: 'Фото не знайдено',
  [DomainErrorCode.MEDIA_NOT_READY]: 'Фото ще завантажується',
  [DomainErrorCode.GALLERY_MEDIA_LIMIT]: 'У галереї вже максимум фото',
  [DomainErrorCode.PENDING_UPLOADS_LIMIT]:
    'Забагато незавершених завантажень, спробуйте пізніше',
  [DomainErrorCode.MEDIA_UPLOAD_NOT_FOUND]: 'Файл не дійшов до сховища',
};

function unwrap<T>(response: ApiResponse<T>): T {
  if (response.success) return response.data;
  const message =
    GALLERY_ERROR_MESSAGES[response.code] ?? GENERIC_ERROR_MESSAGE;
  throw new Error(message);
}

function listUrl(query: GalleryListQuery): string {
  const params = new URLSearchParams({
    trashed: String(query.trashed),
    page: String(query.page),
    pageSize: String(query.pageSize),
  });
  const search = query.search.trim();
  if (search !== '') params.set('search', search);
  return `${AdminApiRoutes.galleries.list}?${params.toString()}`;
}

function mediaListUrl(query: GalleryMediaQuery): string {
  const params = new URLSearchParams({ limit: String(query.limit) });
  if (query.cursor !== null) params.set('cursor', query.cursor);
  if (query.liked) params.set('liked', String(query.liked));
  const path = AdminApiRoutes.galleries.media.replace(
    ID_PARAM,
    query.galleryId,
  );
  return `${path}?${params.toString()}`;
}

export const galleriesService = {
  list: async (query: GalleryListQuery): Promise<AdminGalleryListPageDto> =>
    unwrap(await http.get<AdminGalleryListPageDto>(listUrl(query))),

  counts: async (): Promise<AdminGalleryCountsDto> =>
    unwrap(
      await http.get<AdminGalleryCountsDto>(AdminApiRoutes.galleries.counts),
    ),

  get: async (id: string): Promise<AdminGalleryDto> =>
    unwrap(
      await http.get<AdminGalleryDto>(
        AdminApiRoutes.galleries.byId.replace(ID_PARAM, id),
      ),
    ),

  create: async (input: GallerySettingsInput): Promise<AdminGalleryDto> =>
    unwrap(
      await http.post<AdminGalleryDto>(AdminApiRoutes.galleries.list, input),
    ),

  update: async (input: UpdateGalleryInput): Promise<AdminGalleryDto> =>
    unwrap(
      await http.patch<AdminGalleryDto>(
        AdminApiRoutes.galleries.byId.replace(ID_PARAM, input.id),
        input.settings,
      ),
    ),

  trash: async (id: string): Promise<AdminGalleryDto> =>
    unwrap(
      await http.post<AdminGalleryDto>(
        AdminApiRoutes.galleries.trash.replace(ID_PARAM, id),
      ),
    ),

  restore: async (input: RestoreGalleryInput): Promise<AdminGalleryDto> => {
    const body =
      input.expiresAt === undefined ? {} : { expiresAt: input.expiresAt };
    return unwrap(
      await http.post<AdminGalleryDto>(
        AdminApiRoutes.galleries.restore.replace(ID_PARAM, input.id),
        body,
      ),
    );
  },

  regenerateShareToken: async (id: string): Promise<AdminGalleryDto> =>
    unwrap(
      await http.post<AdminGalleryDto>(
        AdminApiRoutes.galleries.shareToken.replace(ID_PARAM, id),
      ),
    ),

  listMedia: async (
    query: GalleryMediaQuery,
  ): Promise<CursorPageDto<AdminGalleryMediaDto>> =>
    unwrap(
      await http.get<CursorPageDto<AdminGalleryMediaDto>>(mediaListUrl(query)),
    ),

  startMediaUploads: async (
    input: StartMediaUploadsInput,
  ): Promise<MediaUploadTargetDto[]> => {
    const path = AdminApiRoutes.galleries.mediaUploads.replace(
      ID_PARAM,
      input.galleryId,
    );
    return unwrap(
      await http.post<MediaUploadTargetDto[]>(path, { files: input.files }),
    );
  },

  confirmMediaUploads: async (
    input: ConfirmMediaUploadsInput,
  ): Promise<void> => {
    const path = AdminApiRoutes.galleries.media.replace(
      ID_PARAM,
      input.galleryId,
    );
    unwrap(await http.post<null>(path, { mediaIds: input.mediaIds }));
  },

  likedMediaNames: async (galleryId: string): Promise<string[]> => {
    const path = AdminApiRoutes.galleries.likedMediaNames.replace(
      ID_PARAM,
      galleryId,
    );
    const liked = unwrap(await http.get<LikedMediaNamesDto>(path));
    return liked.names;
  },

  mediaComments: async (
    input: GalleryMediaInput,
  ): Promise<AdminGalleryCommentDto[]> => {
    const path = AdminApiRoutes.galleries.mediaComments
      .replace(ID_PARAM, input.galleryId)
      .replace(MEDIA_ID_PARAM, input.mediaId);
    return unwrap(await http.get<AdminGalleryCommentDto[]>(path));
  },

  moveMedia: async (input: MoveGalleryMediaInput): Promise<void> => {
    const path = AdminApiRoutes.galleries.mediaPosition
      .replace(ID_PARAM, input.galleryId)
      .replace(MEDIA_ID_PARAM, input.mediaId);
    unwrap(await http.patch<null>(path, { afterMediaId: input.afterMediaId }));
  },

  setCover: async (input: GalleryMediaInput): Promise<void> => {
    const path = AdminApiRoutes.galleries.cover.replace(
      ID_PARAM,
      input.galleryId,
    );
    unwrap(await http.put<null>(path, { mediaId: input.mediaId }));
  },

  mediaOriginalUrl: async (input: GalleryMediaInput): Promise<string> => {
    const path = AdminApiRoutes.galleries.mediaOriginal
      .replace(ID_PARAM, input.galleryId)
      .replace(MEDIA_ID_PARAM, input.mediaId);
    const original = unwrap(await http.get<MediaOriginalDto>(path));
    return original.url;
  },

  deleteMedia: async (input: DeleteGalleryMediaInput): Promise<void> => {
    const path = AdminApiRoutes.galleries.media.replace(
      ID_PARAM,
      input.galleryId,
    );
    unwrap(await http.delete<null>(path, { mediaIds: input.mediaIds }));
  },

  delete: async (input: DeleteGalleryInput): Promise<void> => {
    const params = new URLSearchParams({ confirmTitle: input.confirmTitle });
    const path = AdminApiRoutes.galleries.byId.replace(ID_PARAM, input.id);
    unwrap(await http.delete<null>(`${path}?${params.toString()}`));
  },
};
