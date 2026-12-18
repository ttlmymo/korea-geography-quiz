// 웹 푸시 시험: 암호화가 RFC 8291 부록 A 의 예시와 똑같이 나오는지, VAPID 서명이 공개 키로 풀리는지, 구독 주소 걸러내기
import test from 'node:test';
import assert from 'node:assert/strict';
import { encryptPayload, vapidHeader, readVapid, b64urlBytes, pushEndpointOk, sendPush } from '../src/webpush.js';
import { b64url } from '../src/google.js';

const ec = { name: 'ECDH', namedCurve: 'P-256' };
function jwkFrom(publicB64, privateB64) {
  const raw = b64urlBytes(publicB64);
  return { kty: 'EC', crv: 'P-256', x: b64url(raw.slice(1, 33)), y: b64url(raw.slice(33, 65)), ...(privateB64 ? { d: privateB64 } : {}) };
}

test('암호화 결과가 RFC 8291 부록 A 예시와 같다', async () => {
  const asPublic = 'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8';
  const asPrivate = 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw';
  const asKeys = {
    publicKey: await crypto.subtle.importKey('jwk', jwkFrom(asPublic), ec, true, []),
    privateKey: await crypto.subtle.importKey('jwk', jwkFrom(asPublic, asPrivate), ec, true, ['deriveBits']),
  };
  const body = await encryptPayload(
    'When I grow up, I want to be a watermelon',
    'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4',
    'BTBZMqHH6r4Tts7J_aSIgg',
    { salt: b64urlBytes('DGv6ra1nlYgDCS1FRnbzlw'), asKeys },
  );
  assert.equal(
    b64url(body),
    'DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN',
  );
});

async function makeVapidEnv() {
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  return { VAPID_JWK: JSON.stringify(await crypto.subtle.exportKey('jwk', pair.privateKey)) };
}

test('VAPID 서명은 공개 키로 풀리고, 받는 곳·기한·보낸 곳이 맞다', async () => {
  const vapid = readVapid(await makeVapidEnv());
  assert.ok(vapid && b64urlBytes(vapid.publicKey).length === 65);
  const now = Date.UTC(2026, 11, 19, 3, 0, 0);
  const h = await vapidHeader('https://fcm.googleapis.com/fcm/send/abc', vapid, 'https://example.test', now);
  const m = h.match(/^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=(.+)$/);
  assert.ok(m, h);
  assert.equal(m[4], vapid.publicKey);
  const claims = JSON.parse(new TextDecoder().decode(b64urlBytes(m[2])));
  assert.deepEqual(claims, { aud: 'https://fcm.googleapis.com', exp: now / 1000 + 12 * 3600, sub: 'https://example.test' });
  const pub = await crypto.subtle.importKey('raw', b64urlBytes(m[4]), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, b64urlBytes(m[3]), new TextEncoder().encode(`${m[1]}.${m[2]}`));
  assert.equal(ok, true);
});

test('비밀 키가 없거나 모양이 틀리면 읽지 않는다', () => {
  assert.equal(readVapid({}), null);
  assert.equal(readVapid({ VAPID_JWK: '{"kty":"RSA"}' }), null);
  assert.equal(readVapid({ VAPID_JWK: '글자' }), null);
});

test('구독 주소는 알려진 푸시 서버의 https 주소만', () => {
  assert.equal(pushEndpointOk('https://fcm.googleapis.com/fcm/send/x'), true);
  assert.equal(pushEndpointOk('https://updates.push.services.mozilla.com/wpush/v2/x'), true);
  assert.equal(pushEndpointOk('https://web.push.apple.com/x'), true);
  assert.equal(pushEndpointOk('https://wns2-par02p.notify.windows.com/w/?token=x'), true);
  assert.equal(pushEndpointOk('http://fcm.googleapis.com/fcm/send/x'), false);
  assert.equal(pushEndpointOk('https://fcm.googleapis.com.evil.test/x'), false);
  assert.equal(pushEndpointOk('https://evil.test/push.apple.com'), false);
  assert.equal(pushEndpointOk('https://user:pw@fcm.googleapis.com/x'), false);
  assert.equal(pushEndpointOk('주소 아님'), false);
});

test('보내기: 머리글이 맞고, 받는 기기 비밀 키로 풀면 보낸 내용이 나온다', async () => {
  const vapid = readVapid(await makeVapidEnv());
  const ua = await crypto.subtle.generateKey(ec, true, ['deriveBits']);
  const uaPublic = new Uint8Array(await crypto.subtle.exportKey('raw', ua.publicKey));
  const authSecret = crypto.getRandomValues(new Uint8Array(16));
  const sub = { endpoint: 'https://fcm.googleapis.com/fcm/send/abc', p256dh: b64url(uaPublic), auth: b64url(authSecret) };
  let seen;
  const r = await sendPush(sub, { title: '제목', body: '내용' }, { vapid, subject: 'https://example.test', fetcher: async (url, init) => ((seen = { url, init }), new Response('', { status: 201 })) });
  assert.deepEqual(r, { ok: true, gone: false, status: 201 });
  assert.equal(seen.url, sub.endpoint);
  assert.equal(seen.init.headers['Content-Encoding'], 'aes128gcm');
  assert.match(seen.init.headers.Authorization, /^vapid t=.+, k=.+$/);

  // 받는 쪽처럼 풀어 본다(RFC 8188·8291)
  const body = seen.init.body;
  const salt = body.slice(0, 16);
  const idlen = body[20];
  const asPublic = body.slice(21, 21 + idlen);
  const cipher = body.slice(21 + idlen);
  const hmac = async (k, d) => new Uint8Array(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', k, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), d));
  const cat = (...p) => Uint8Array.from(p.flatMap((x) => [...x]));
  const te = new TextEncoder();
  const asKey = await crypto.subtle.importKey('raw', asPublic, ec, false, []);
  const secret = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: asKey }, ua.privateKey, 256));
  const ikm = await hmac(await hmac(authSecret, secret), cat(te.encode('WebPush: info\0'), uaPublic, asPublic, [1]));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, cat(te.encode('Content-Encoding: aes128gcm\0'), [1]))).slice(0, 16);
  const nonce = (await hmac(prk, cat(te.encode('Content-Encoding: nonce\0'), [1]))).slice(0, 12);
  const plain = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: nonce }, await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['decrypt']), cipher));
  assert.equal(plain[plain.length - 1], 2);
  assert.deepEqual(JSON.parse(new TextDecoder().decode(plain.slice(0, -1))), { title: '제목', body: '내용' });

  const gone = await sendPush(sub, { title: 'x' }, { vapid, subject: 'https://example.test', fetcher: async () => new Response('', { status: 410 }) });
  assert.deepEqual(gone, { ok: false, gone: true, status: 410 });
});
