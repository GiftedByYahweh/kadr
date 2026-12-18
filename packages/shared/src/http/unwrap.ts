import type { ApiResponse } from '../api/index.ts';
import type { AppErrorCode } from '../errors/index.ts';

export const GENERIC_ERROR_MESSAGE = 'Щось пішло не так. Спробуйте ще раз';

export type ErrorMessages = Partial<Record<AppErrorCode, string>>;

export function unwrapResponse<T>(
  response: ApiResponse<T>,
  messages: ErrorMessages,
): T {
  if (response.success) return response.data;
  throw new Error(messages[response.code] ?? GENERIC_ERROR_MESSAGE);
}
