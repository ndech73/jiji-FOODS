interface ApiErrorBody {
  error?: string;
  message?: string;
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? '';

export async function apiRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  });

  const contentType = response.headers.get('content-type');
  const body: unknown = contentType?.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const errorBody = body as ApiErrorBody;
    const message =
      typeof errorBody === 'object' && errorBody !== null
        ? errorBody.error ?? errorBody.message
        : undefined;
    throw new Error(message || `Request failed (${response.status})`);
  }

  return body as T;
}
