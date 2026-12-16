// 구글 쪽 인증 두 가지.
// 1) 서비스 계정 토큰: 서버가 Play Console 데이터를 읽을 때 쓴다(키는 서버 비밀값에만 둔다).
// 2) 구글 로그인 ID 토큰 확인: 누가 들어왔는지(이메일) 확인할 때만 쓴다.

const enc = new TextEncoder();

export function b64url(input) {
  const bytes = typeof input === 'string' ? enc.encode(input) : new Uint8Array(input);
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(s) {
  const pad = s.length % 4 ? '='.repeat(4 - (s.length % 4)) : '';
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + pad);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

const SA_SCOPES = [
  'https://www.googleapis.com/auth/androidpublisher',
  'https://www.googleapis.com/auth/playdeveloperreporting',
  'https://www.googleapis.com/auth/devstorage.read_only', // 재무 보고서 버킷 읽기
].join(' ');

let saCache = { token: null, exp: 0 };

async function importPkcs8(pem) {
  const b64 = pem.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
}

/** 서비스 계정 키(JSON 문자열)로 접근 토큰을 받는다. 만료 전까지 재사용. */
export async function serviceAccountToken(env, fetchImpl = fetch) {
  const now = Math.floor(Date.now() / 1000);
  if (saCache.token && now < saCache.exp - 120) return saCache.token;
  if (!env.GOOGLE_SERVICE_ACCOUNT_JSON) throw new Error('서버에 서비스 계정 키(GOOGLE_SERVICE_ACCOUNT_JSON)가 설정되지 않았습니다.');
  let sa;
  try {
    sa = JSON.parse(env.GOOGLE_SERVICE_ACCOUNT_JSON);
  } catch {
    throw new Error('서비스 계정 키(GOOGLE_SERVICE_ACCOUNT_JSON)가 올바른 JSON이 아닙니다.');
  }
  const tokenUri = sa.token_uri || 'https://oauth2.googleapis.com/token';
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: sa.private_key_id }));
  const claims = b64url(JSON.stringify({ iss: sa.client_email, scope: SA_SCOPES, aud: tokenUri, iat: now, exp: now + 3600 }));
  const key = await importPkcs8(sa.private_key);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, enc.encode(`${header}.${claims}`));
  const res = await fetchImpl(tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${header}.${claims}.${b64url(sig)}` }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) throw new Error(`서비스 계정 토큰을 받지 못했습니다 (${data.error_description || data.error || res.status}).`);
  saCache = { token: data.access_token, exp: now + Number(data.expires_in || 3600) };
  return saCache.token;
}

export function _resetCaches() {
  saCache = { token: null, exp: 0 };
  jwksCache = { keys: null, exp: 0 };
}

const JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
let jwksCache = { keys: null, exp: 0 };

async function googleKeys(fetchImpl) {
  if (jwksCache.keys && Date.now() < jwksCache.exp) return jwksCache.keys;
  const res = await fetchImpl(JWKS_URL);
  if (!res.ok) throw new Error('구글 공개 키를 받지 못했습니다.');
  const data = await res.json();
  const maxAge = Number(/max-age=(\d+)/.exec(res.headers.get('cache-control') || '')?.[1] || 3600);
  jwksCache = { keys: data.keys || [], exp: Date.now() + maxAge * 1000 };
  return jwksCache.keys;
}

/**
 * 구글 로그인 ID 토큰을 확인하고 { email, name, picture } 를 돌려준다.
 * 서명·발급자·대상(클라이언트 ID)·만료·이메일 확인 여부를 모두 본다.
 */
export async function verifyIdToken(credential, clientId, fetchImpl = fetch, nowMs = Date.now()) {
  if (!clientId) throw new Error('서버에 구글 로그인 클라이언트 ID(GOOGLE_CLIENT_ID)가 설정되지 않았습니다.');
  const parts = String(credential || '').split('.');
  if (parts.length !== 3) throw new Error('로그인 정보가 올바르지 않습니다.');
  let header, payload;
  try {
    header = JSON.parse(new TextDecoder().decode(b64urlDecode(parts[0])));
    payload = JSON.parse(new TextDecoder().decode(b64urlDecode(parts[1])));
  } catch {
    throw new Error('로그인 정보가 올바르지 않습니다.');
  }
  if (header.alg !== 'RS256') throw new Error('로그인 정보가 올바르지 않습니다.');
  const jwk = (await googleKeys(fetchImpl)).find((k) => k.kid === header.kid);
  if (!jwk) throw new Error('로그인 정보를 확인할 수 없습니다. 다시 로그인해 주십시오.');
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlDecode(parts[2]), enc.encode(`${parts[0]}.${parts[1]}`));
  if (!ok) throw new Error('로그인 정보의 서명이 맞지 않습니다.');
  const now = Math.floor(nowMs / 1000);
  if (!['accounts.google.com', 'https://accounts.google.com'].includes(payload.iss)) throw new Error('구글이 발급한 로그인 정보가 아닙니다.');
  if (payload.aud !== clientId) throw new Error('이 앱을 위한 로그인 정보가 아닙니다.');
  if (!payload.exp || payload.exp < now - 30) throw new Error('로그인 정보가 만료됐습니다. 다시 로그인해 주십시오.');
  if (!payload.email || payload.email_verified === false || payload.email_verified === 'false') throw new Error('이메일이 확인된 구글 계정만 쓸 수 있습니다.');
  return { email: String(payload.email).toLowerCase(), name: payload.name || '', picture: payload.picture || '' };
}
