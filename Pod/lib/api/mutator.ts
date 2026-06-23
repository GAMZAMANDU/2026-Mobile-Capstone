import { supabase } from '../supabase/client';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export interface ErrorType<T> {
  message: string;
  status: number;
  data: T;
}

export const supabaseFetch = async <T>(
  url: string,
  options: RequestInit = {}
): Promise<T> => {
  const { data: { session } } = await supabase.auth.getSession();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'apikey': SUPABASE_ANON_KEY,
    'Authorization': session
      ? `Bearer ${session.access_token}`
      : `Bearer ${SUPABASE_ANON_KEY}`,
    ...(options.headers as Record<string, string> || {}),
  };

  // PostgREST: prefer return=representation for mutations
  if (options.method && options.method !== 'GET') {
    headers['Prefer'] = 'return=representation';
  }

  const response = await fetch(`${SUPABASE_URL}/rest/v1${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: response.statusText }));
    throw { message: error.message || 'Request failed', status: response.status, data: error };
  }

  if (response.status === 204) return null as T;
  return response.json() as Promise<T>;
};
