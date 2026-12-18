// 파이어베이스 푸시(FCM HTTP v1): 테트라이더스 관리자앱 폰으로 알림을 보낸다.
// - 현황판 전용 파이어베이스 프로젝트의 서비스 계정 키(FCM_SERVICE_ACCOUNT_JSON)만 쓴다.
//   Play 자료를 읽는 서비스 계정(GOOGLE_SERVICE_ACCOUNT_JSON)과 섞지 않는다.
// - 알림 글은 data 로만 보내고, 화면에 띄우는 일은 앱이 한다(잠금 화면에서는 내용을 가린다).

import { b64url } from './google.js';

const SCOPE = 'https://www.googleapis.com/auth/firebase.messaging';
let cache = { token: null, exp: 0, who: '' };

export function readFcm(env) {
  if (!env.FCM_SERVICE_ACCOUNT_JSON) return null;
  try {
    const sa = JSON.parse(env.FCM_SERVICE_ACCOUNT_JSON);
    return sa.client_email && sa.private_key && sa.project_id ? sa : null;
  } catch {
    return null;
  }
}

async function accessToken(sa, fetcher) {
  const now = Math.floor(Date.now() / 1000);
  if (cache.token && cache.who === sa.client_email && now < cache.exp - 120) return cache.token;
  const tokenUri = sa.token_uri || 'https://oauth2.googleapis.com/token';
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: sa.private_key_id }));
  const claims = b64url(JSON.stringify({ iss: sa.client_email, scope: SCOPE, aud: tokenUri, iat: now, exp: now + 3600 }));
  const der = Uint8Array.from(atob(sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '')), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(`${header}.${claims}`));
  const res = await fetcher(tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${header}.${claims}.${b64url(sig)}` }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) throw new Error(`파이어베이스 토큰을 받지 못했습니다 (${data.error || res.status}).`);
  cache = { token: data.access_token, exp: now + Number(data.expires_in || 3600), who: sa.client_email };
  return cache.token;
}

export const _resetFcmCache = () => {
  cache = { token: null, exp: 0, who: '' };
};

/**
 * 한 폰으로 보낸다. 돌려주는 것: { ok, gone(푸시 주소가 없어짐 — 지운다), status }
 */
export async function sendFcm(sa, fcmToken, message, { fetcher = fetch } = {}) {
  const access = await accessToken(sa, fetcher);
  const res = await fetcher(`https://fcm.googleapis.com/v1/projects/${encodeURIComponent(sa.project_id)}/messages:send`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${access}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: {
        token: fcmToken,
        data: { title: String(message.title || ''), body: String(message.body || ''), url: String(message.url || '/') },
        android: { priority: 'HIGH', ttl: '86400s' },
      },
    }),
  });
  if (res.ok) return { ok: true, status: res.status };
  const err = await res.json().catch(() => ({}));
  const code = err?.error?.details?.find?.((d) => d.errorCode)?.errorCode || err?.error?.status || '';
  // INVALID_ARGUMENT 는 글 모양이 잘못됐을 때도 나와서 주소를 지우는 이유로 삼지 않는다
  return { ok: false, gone: res.status === 404 || code === 'UNREGISTERED', status: res.status };
}
