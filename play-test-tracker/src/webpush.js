// 웹 푸시 보내기(바깥 꾸러미 없이 WebCrypto 만 씀)
// - 내용 암호화: RFC 8291(aes128gcm) — 받는 기기의 공개 키(p256dh)·비밀(auth)로 잠근다
// - 보내는 쪽 증명: RFC 8292(VAPID) — 우리 비밀 키로 서명한 JWT 를 붙인다
// 비밀 키는 `wrangler secret put VAPID_JWK` 로만 넣는다(P-256 JWK 글자). 공개 키는 비밀 키에서 만들어 쓴다.

import { b64url } from './google.js';

const enc = new TextEncoder();

export function b64urlBytes(s) {
  const t = String(s || '').replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(t + '='.repeat((4 - (t.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function concat(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

async function hmac(key, data) {
  const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, data));
}

/** 비밀 키(JWK 글자)를 읽는다. 없거나 모양이 틀리면 null */
export function readVapid(env) {
  try {
    const jwk = JSON.parse(env.VAPID_JWK || '');
    if (jwk.kty !== 'EC' || jwk.crv !== 'P-256' || !jwk.d || !jwk.x || !jwk.y) return null;
    const publicKey = b64url(concat(new Uint8Array([4]), b64urlBytes(jwk.x), b64urlBytes(jwk.y)));
    return { jwk, publicKey };
  } catch {
    return null;
  }
}

/**
 * 내용 암호화(RFC 8291). 돌려주는 것: 보낼 몸통(소금 16 + 레코드 크기 4 + 키 길이 1 + 보내는 쪽 공개 키 65 + 암호문)
 * salt·asKeys 는 시험에서 정해진 값으로 맞춰 볼 때만 넣는다.
 */
export async function encryptPayload(text, p256dh, auth, { salt, asKeys } = {}) {
  const uaPublic = b64urlBytes(p256dh);
  const authSecret = b64urlBytes(auth);
  if (uaPublic.length !== 65 || authSecret.length !== 16) throw new Error('구독 키 모양이 틀렸습니다.');
  salt ||= crypto.getRandomValues(new Uint8Array(16));
  const as = asKeys || (await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']));
  const asPublic = new Uint8Array(await crypto.subtle.exportKey('raw', as.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPublic, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdhSecret = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, as.privateKey, 256));

  const prkKey = await hmac(authSecret, ecdhSecret);
  const ikm = await hmac(prkKey, concat(enc.encode('WebPush: info\0'), uaPublic, asPublic, new Uint8Array([1])));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, enc.encode('Content-Encoding: aes128gcm\0\x01'))).slice(0, 16);
  const nonce = (await hmac(prk, enc.encode('Content-Encoding: nonce\0\x01'))).slice(0, 12);

  const plain = concat(enc.encode(text), new Uint8Array([2])); // 마지막 레코드 표시
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, plain));

  const head = new Uint8Array(16 + 4 + 1 + asPublic.length);
  head.set(salt, 0);
  new DataView(head.buffer).setUint32(16, 4096);
  head[20] = asPublic.length;
  head.set(asPublic, 21);
  return concat(head, cipher);
}

/** VAPID 머리글 값: 받는 푸시 서버 주소(origin)에 12시간 동안 쓸 수 있는 서명 */
export async function vapidHeader(endpoint, vapid, subject, now = Date.now()) {
  const head = b64url(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const claims = b64url(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: subject }));
  const key = await crypto.subtle.importKey('jwk', { ...vapid.jwk, key_ops: ['sign'], ext: true }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(`${head}.${claims}`));
  return `vapid t=${head}.${claims}.${b64url(sig)}, k=${vapid.publicKey}`;
}

// 구독 주소는 알려진 푸시 서버만 받는다(아무 주소로나 서버가 요청을 보내지 않게)
const PUSH_HOSTS = [/^fcm\.googleapis\.com$/, /^android\.googleapis\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)push\.apple\.com$/, /(^|\.)notify\.windows\.com$/];
export function pushEndpointOk(endpoint) {
  try {
    const u = new URL(endpoint);
    return u.protocol === 'https:' && !u.username && !u.password && PUSH_HOSTS.some((re) => re.test(u.hostname));
  } catch {
    return false;
  }
}

/**
 * 한 기기에 보낸다. 돌려주는 것: { ok, gone, status }
 * gone 이면 기기가 구독을 끊은 것(404·410)이라 지워야 한다.
 */
export async function sendPush(sub, message, { vapid, subject, fetcher = fetch, ttl = 86400 } = {}) {
  const body = await encryptPayload(JSON.stringify(message), sub.p256dh, sub.auth);
  const res = await fetcher(sub.endpoint, {
    method: 'POST',
    headers: {
      Authorization: await vapidHeader(sub.endpoint, vapid, subject),
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      TTL: String(ttl),
      Urgency: 'normal',
    },
    body,
  });
  return { ok: res.status >= 200 && res.status < 300, gone: res.status === 404 || res.status === 410, status: res.status };
}
