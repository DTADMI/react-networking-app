import { useQuery, useMutation, QueryKey, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query'
import { api } from './api'

export type Json = Record<string, unknown> | unknown[] | string | number | boolean | null

export async function json<T = unknown>(path: string, init?: RequestInit): Promise<T> {
  const r = await api(path, init)
  if (!r.ok) {
    const text = await r.text().catch(() => '')
    throw new Error(text || `Request failed: ${r.status}`)
  }
  return r.json() as Promise<T>
}

export function useApiQuery<T = unknown>(key: QueryKey, path: string, options?: Omit<UseQueryOptions<T>, 'queryKey' | 'queryFn'>) {
  return useQuery<T>({
    queryKey: key,
    queryFn: () => json<T>(path),
    staleTime: 30_000,
    retry: 2,
    ...options,
  })
}

export function useApiMutation<TData = unknown, TVars = unknown>(path: string, options?: UseMutationOptions<TData, Error, TVars>) {
  return useMutation<TData, Error, TVars>({
    mutationFn: async (vars: TVars) => json<TData>(path, {
      method: 'POST',
      body: JSON.stringify(vars),
    }),
    ...options,
  })
}
