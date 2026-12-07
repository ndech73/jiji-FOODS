interface ApiErrorBody {
  error?: string;
  message?: string;
}

export class ApiRequestError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? '';
let accessToken: string | null = null;
let refreshInFlight: Promise<void> | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

async function readBody(response: Response): Promise<unknown> {
  if (response.status === 204) {
    return undefined;
  }

  const contentType = response.headers.get('content-type');
  return contentType?.includes('application/json') ? response.json() : response.text();
}

function errorMessage(body: unknown, status: number): string {
  if (typeof body === 'object' && body !== null) {
    const errorBody = body as ApiErrorBody;
    if (typeof errorBody.error === 'string') return errorBody.error;
    if (typeof errorBody.message === 'string') return errorBody.message;
  }

  return `Request failed (${status})`;
}

async function sendRequest(
  path: string,
  init: RequestInit | undefined,
  includeAccessToken: boolean,
): Promise<Response> {
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (includeAccessToken && accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  return fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  });
}

async function refreshAccessToken(): Promise<void> {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      const response = await sendRequest(
        '/api/auth/refresh',
        { method: 'POST' },
        false,
      );
      const body: unknown = await readBody(response);
      if (!response.ok) {
        accessToken = null;
        throw new ApiRequestError(errorMessage(body, response.status), response.status);
      }

      if (
        typeof body !== 'object' ||
        body === null ||
        !('accessToken' in body) ||
        typeof body.accessToken !== 'string'
      ) {
        accessToken = null;
        throw new Error('The session refresh response did not include an access token');
      }

      accessToken = body.accessToken;
    })().finally(() => {
      refreshInFlight = null;
    });
  }

  return refreshInFlight;
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  let response = await sendRequest(path, init, true);

  if (response.status === 401 && accessToken && !path.startsWith('/api/auth/')) {
    await refreshAccessToken();
    response = await sendRequest(path, init, true);
  }

  const body: unknown = await readBody(response);
  if (!response.ok) {
    throw new ApiRequestError(errorMessage(body, response.status), response.status);
  }

  return body as T;
}
