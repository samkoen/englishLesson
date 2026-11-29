const API_URL = import.meta.env.VITE_API_URL ?? '/api';
const TOKEN_KEY = 'englishLesson.token';

/** Error carrying the code sent by the backend (e.g. INVALID_CREDENTIALS). */
export class ApiError extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
  ) {
    super(code);
  }
}

export const tokenStore = {
  get: (): string | null => localStorage.getItem(TOKEN_KEY),
  set: (token: string): void => localStorage.setItem(TOKEN_KEY, token),
  clear: (): void => localStorage.removeItem(TOKEN_KEY),
};

let onUnauthorized: () => void = () => undefined;

export function setUnauthorizedHandler(handler: () => void): void {
  onUnauthorized = handler;
}

export async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('NETWORK', 0);
  }
  if (response.status === 401 && token) onUnauthorized();
  if (!response.ok) throw new ApiError(await readErrorCode(response), response.status);
  return (await response.json()) as T;
}

async function readErrorCode(response: Response): Promise<string> {
  try {
    const data = await response.json();
    const message = Array.isArray(data.message) ? data.message[0] : data.message;
    return typeof message === 'string' ? message : 'UNKNOWN';
  } catch {
    return 'UNKNOWN';
  }
}
