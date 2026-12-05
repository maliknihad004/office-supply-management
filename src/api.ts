export type ApiResponse<T> = { data: T };
export async function request<T>(url: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch('/api' + url, {
    method, headers: { 'Content-Type': 'application/json' },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {})
  });
  if (!response.ok) {
    const error: unknown = await response.json().catch(() => null);
    const message = typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string' ? error.message : `Request failed (${response.status})`;
    throw new Error(message);
  }
  if (response.status === 204) return undefined as T;
  const result: ApiResponse<T> = await response.json();
  return result.data;
}
export function createApi<T extends { readonly id: number }, Create>(resource: string) {
  return {
    list: (): Promise<T[]> => request<T[]>(resource),
    create: (data: Create): Promise<T> => request<T>(resource, 'POST', data),
    update: (id: number, data: Partial<Create>): Promise<T> => request<T>(`${resource}/${id}`, 'PUT', data),
    remove: (id: number): Promise<void> => request<void>(`${resource}/${id}`, 'DELETE')
  };
}
