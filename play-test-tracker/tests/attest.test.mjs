// 키 증명 확인 시험: 진짜 폰과 같은 모양의 사슬을 만들어, 맞는 것만 통과하고 틀린 것은 모두 막히는지 본다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyAttestation, googleRootKeys, verifyDeviceSig, fetchRevoked, AttestError } from '../src/attest.js';
import { makeChain, signWith, ecKey } from './attest-helper.mjs';

const PKG = 'com.Tetriders.playtesttracker';
const SIGNER = 'c1806a96bf0b360be72edf06c5f2e2e2f0742f048f7b8e3efedf11d023368946';
const challenge = new Uint8Array(32).fill(7);
const good = { challenge, pkg: PKG, signer: SIGNER };
const opts = (c, extra = {}) => ({ challenge, packageName: PKG, signer: SIGNER, roots: [c.rootSpki], ...extra });

async function rejects(p, re) {
  await assert.rejects(p, (e) => e instanceof AttestError && re.test(e.message));
}

test('구글 루트 두 개(RSA·EC)를 읽는다', () => {
  assert.equal(googleRootKeys().length, 2);
});

test('맞는 사슬: 보안 칩 열쇠·잠긴 폰·검증된 부팅·우리 앱이면 공개 키를 돌려준다', async () => {
  const c = makeChain(good);
  const r = await verifyAttestation(c.chain, opts(c));
  assert.equal(r.securityLevel, 1);
  assert.equal(r.deviceLocked, true);
  assert.equal(r.verifiedBootState, 0);
  assert.match(r.publicKey, /^MFkw/); // EC P-256 SPKI
  const s = makeChain({ ...good, securityLevel: 2 });
  assert.equal((await verifyAttestation(s.chain, opts(s))).securityLevel, 2, 'StrongBox 도 받는다');
});

test('믿지 않는 루트·순서가 바뀐 사슬·서명이 바뀐 사슬은 막는다', async () => {
  const c = makeChain(good);
  await rejects(verifyAttestation(c.chain, { ...opts(c), roots: googleRootKeys() }), /구글 증명서로 이어지지/);
  await rejects(verifyAttestation([c.chain[1], c.chain[0], c.chain[2]], opts(c)), /순서/);
  const leaf = Buffer.from(c.chain[0], 'base64');
  leaf[leaf.length - 80] ^= 1; // 서명 안쪽 한 바이트
  await assert.rejects(verifyAttestation([leaf.toString('base64'), c.chain[1], c.chain[2]], opts(c)));
  await rejects(verifyAttestation([c.chain[0]], opts(c)), /사슬/);
});

test('소프트웨어 열쇠·잠금 풀린 폰·변조된 부팅은 막는다', async () => {
  const sw = makeChain({ ...good, securityLevel: 0 });
  await rejects(verifyAttestation(sw.chain, opts(sw)), /보안 칩/);
  const open = makeChain({ ...good, locked: false });
  await rejects(verifyAttestation(open.chain, opts(open)), /잠금이 풀렸거나/);
  const boot = makeChain({ ...good, bootState: 2 });
  await rejects(verifyAttestation(boot.chain, opts(boot)), /변조/);
});

test('일회용 값·앱 이름·앱 서명이 다르면 막는다', async () => {
  const c = makeChain(good);
  await rejects(verifyAttestation(c.chain, { ...opts(c), challenge: new Uint8Array(32).fill(8) }), /일회용 값/);
  const pkg = makeChain({ ...good, pkg: 'com.evil.copy' });
  await rejects(verifyAttestation(pkg.chain, opts(pkg)), /테트라이더스 관리자앱에서 만든 열쇠가 아닙니다/);
  const sig = makeChain({ ...good, signer: 'ab'.repeat(32) });
  await rejects(verifyAttestation(sig.chain, opts(sig)), /서명이 아닙니다/);
});

test('구글이 폐기한 증명서는 막는다(폐기 목록은 16진수 일련번호)', async () => {
  const c = makeChain(good);
  await rejects(verifyAttestation(c.chain, { ...opts(c), revoked: new Set([c.serials.mid]) }), /폐기/);
  const list = await fetchRevoked(async () => new Response(JSON.stringify({ entries: { B02: { status: 'REVOKED' } } })));
  assert.deepEqual([...list], ['b02']);
  await rejects(fetchRevoked(async () => new Response('x', { status: 500 })), /폐기 목록/);
});

test('내 컴퓨터 시험 모드(dev)는 소프트웨어 열쇠·모르는 루트를 받지만 일회용 값·앱은 여전히 본다', async () => {
  const sw = makeChain({ ...good, securityLevel: 0, locked: false, bootState: 2 });
  const r = await verifyAttestation(sw.chain, { challenge, packageName: PKG, signer: SIGNER, dev: true });
  assert.equal(r.trustedRoot, false);
  await rejects(verifyAttestation(sw.chain, { challenge: new Uint8Array(32), packageName: PKG, signer: SIGNER, dev: true }), /일회용 값/);
});

test('기기 열쇠 서명 확인: 같은 글·같은 열쇠만 통과', async () => {
  const c = makeChain(good);
  const r = await verifyAttestation(c.chain, opts(c));
  const sig = signWith(c.device.privateKey, '안녕');
  assert.equal(await verifyDeviceSig(r.publicKey, '안녕', sig), true);
  assert.equal(await verifyDeviceSig(r.publicKey, '안녕?', sig), false);
  assert.equal(await verifyDeviceSig(r.publicKey, '안녕', signWith(ecKey().privateKey, '안녕')), false);
  assert.equal(await verifyDeviceSig(r.publicKey, '안녕', 'AAAA'), false);
});
