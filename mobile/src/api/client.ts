const API_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000/api/v1').replace(/\/$/, '');

export class ApiError extends Error {
  code: string;
  status: number;

  constructor(message: string, status: number, code = 'REQUEST_FAILED') {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

interface ApiResponse<T> {
  data: T;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);
  try {
    response = await fetch(`${API_URL}${path}`, { ...options, headers, signal: controller.signal });
  } catch (issue) {
    if (issue instanceof Error && issue.name === 'AbortError') {
      throw new ApiError('The server took too long to respond. Try again.', 0, 'REQUEST_TIMEOUT');
    }
    throw new ApiError('Could not reach the server. Check your connection and API address.', 0, 'NETWORK_ERROR');
  } finally {
    clearTimeout(timeoutId);
  }

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(
      result?.error?.message || 'The request could not be completed.',
      response.status,
      result?.error?.code,
    );
  }
  return (result as ApiResponse<T>).data;
}

export const apiBaseUrl = API_URL;
