import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri } from 'expo-auth-session';
import { supabase } from '../supabase/client';

WebBrowser.maybeCompleteAuthSession();

export function getRedirectUri() {
  return makeRedirectUri({
    scheme: 'pod',
    path: 'auth-callback',
  });
}

export async function signInWithKakao() {
  const redirectTo = getRedirectUri();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'kakao',
    options: {
      redirectTo,
      skipBrowserRedirect: true,
      scopes: 'account_email profile_image profile_nickname',
    },
  });

  if (error) throw error;
  if (!data.url) throw new Error('No OAuth URL returned');

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);

  if (result.type !== 'success') {
    if (result.type === 'cancel') throw new Error('Login cancelled');
    throw new Error('Login failed');
  }

  // Extract tokens from the redirect URL fragment/params
  const url = result.url;
  const params = extractParamsFromUrl(url);

  if (params.error) {
    throw new Error(params.error_description || params.error);
  }

  if (params.access_token) {
    const { data: sessionData, error: sessionError } = await supabase.auth.setSession({
      access_token: params.access_token,
      refresh_token: params.refresh_token || '',
    });
    if (sessionError) throw sessionError;
    return sessionData.session;
  }

  // If code-based flow (PKCE)
  if (params.code) {
    const { data: sessionData, error: sessionError } = await supabase.auth.exchangeCodeForSession(params.code);
    if (sessionError) throw sessionError;
    return sessionData.session;
  }

  throw new Error('No session tokens in redirect URL');
}

function extractParamsFromUrl(url: string): Record<string, string> {
  const params: Record<string, string> = {};

  // Try fragment first (implicit flow), then query string (code flow)
  const hashPart = url.split('#')[1] || '';
  const queryPart = url.split('?')[1]?.split('#')[0] || '';

  for (const part of [hashPart, queryPart]) {
    if (!part) continue;
    for (const pair of part.split('&')) {
      const [key, value] = pair.split('=');
      if (key) params[decodeURIComponent(key)] = decodeURIComponent(value || '');
    }
  }

  return params;
}
