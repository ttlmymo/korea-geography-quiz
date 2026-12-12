// 구글 로그인 정보 확인과 서비스 계정 토큰 만들기 시험(구글 서버 대신 가짜 응답을 쓴다)
import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyIdToken, serviceAccountToken, b64url, _resetCaches } from '../src/google.js';

const CLIENT_ID = 'test-client.apps.googleusercontent.com';

async function keyPair() {
  return crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['sign', 'verify'],
  );
}

async function signJwt(privateKey, header, payload) {
  const h = b64url(JSON.stringify(header));
  const p = b64url(JSON.stringify(payload));
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', privateKey, new TextEncoder().encode(`${h}.${p}`));
  return `${h}.${p}.${b64url(sig)}`;
}

async function setup() {
  _resetCaches();
  const kp = await keyPair();
  const jwk = { ...(await crypto.subtle.exportKey('jwk', kp.publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' };
  const fakeFetch = async () => new Response(JSON.stringify({ keys: [jwk] }), { headers: { 'cache-control': 'max-age=600' } });
  const now = Math.floor(Date.now() / 1000);
  const good = { iss: 'https://accounts.google.com', aud: CLIENT_ID, exp: now + 600, email: 'Dev@Example.com', email_verified: true, name: '개발자' };
  return { kp, fakeFetch, good, sign: (payload, header = { alg: 'RS256', kid: 'k1' }) => signJwt(kp.privateKey, header, payload) };
}

test('올바른 구글 로그인 정보는 이메일(소문자)을 돌려준다', async () => {
  const { fakeFetch, good, sign } = await setup();
  const u = await verifyIdToken(await sign(good), CLIENT_ID, fakeFetch);
  assert.equal(u.email, 'dev@example.com');
  assert.equal(u.name, '개발자');
});

test('다른 앱용·만료·이메일 미확인·다른 발급자는 거절한다', async () => {
  const { fakeFetch, good, sign } = await setup();
  await assert.rejects(verifyIdToken(await sign({ ...good, aud: 'other' }), CLIENT_ID, fakeFetch), /이 앱을 위한/);
  await assert.rejects(verifyIdToken(await sign({ ...good, exp: 1000 }), CLIENT_ID, fakeFetch), /만료/);
  await assert.rejects(verifyIdToken(await sign({ ...good, email_verified: false }), CLIENT_ID, fakeFetch), /이메일이 확인된/);
  await assert.rejects(verifyIdToken(await sign({ ...good, iss: 'https://evil.example' }), CLIENT_ID, fakeFetch), /구글이 발급한/);
});

test('서명을 고친 정보는 거절한다', async () => {
  const { fakeFetch, good, sign } = await setup();
  const token = await sign(good);
  const [h, , s] = token.split('.');
  const forged = `${h}.${b64url(JSON.stringify({ ...good, email: 'owner@example.com' }))}.${s}`;
  await assert.rejects(verifyIdToken(forged, CLIENT_ID, fakeFetch), /서명/);
  // 다른 키로 서명한 것
  const other = await keyPair();
  const t2 = await signJwt(other.privateKey, { alg: 'RS256', kid: 'k1' }, good);
  await assert.rejects(verifyIdToken(t2, CLIENT_ID, fakeFetch), /서명/);
  // 서명 없는 방식(alg none)
  await assert.rejects(verifyIdToken(`${b64url('{"alg":"none"}')}.${b64url(JSON.stringify(good))}.`, CLIENT_ID, fakeFetch));
});

test('서비스 계정 토큰: 올바르게 서명한 요청을 보내고 받은 토큰을 다시 쓴다', async () => {
  _resetCaches();
  const kp = await keyPair();
  const pkcs8 = new Uint8Array(await crypto.subtle.exportKey('pkcs8', kp.privateKey));
  const pem = `-----BEGIN PRIVATE KEY-----\n${btoa(String.fromCharCode(...pkcs8))}\n-----END PRIVATE KEY-----\n`;
  const env = { GOOGLE_SERVICE_ACCOUNT_JSON: JSON.stringify({ client_email: 'sa@proj.iam.gserviceaccount.com', private_key: pem, private_key_id: 'abc' }) };
  let calls = 0;
  const fakeFetch = async (url, init) => {
    calls++;
    assert.equal(url, 'https://oauth2.googleapis.com/token');
    const assertion = new URLSearchParams(init.body).get('assertion');
    const [h, p, s] = assertion.split('.');
    const pad = (x) => x.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (x.length % 4)) % 4);
    const ok = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      kp.publicKey,
      Uint8Array.from(atob(pad(s)), (c) => c.charCodeAt(0)),
      new TextEncoder().encode(`${h}.${p}`),
    );
    assert.ok(ok, '서명이 맞아야 한다');
    const claims = JSON.parse(atob(pad(p)));
    assert.equal(claims.iss, 'sa@proj.iam.gserviceaccount.com');
    assert.match(claims.scope, /androidpublisher/);
    assert.match(claims.scope, /playdeveloperreporting/);
    return new Response(JSON.stringify({ access_token: 'tok-1', expires_in: 3600 }));
  };
  assert.equal(await serviceAccountToken(env, fakeFetch), 'tok-1');
  assert.equal(await serviceAccountToken(env, fakeFetch), 'tok-1');
  assert.equal(calls, 1);
});

test('서비스 계정 키가 없으면 알아듣기 쉬운 오류', async () => {
  _resetCaches();
  await assert.rejects(serviceAccountToken({}), /GOOGLE_SERVICE_ACCOUNT_JSON/);
});
