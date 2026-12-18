// 시험용 키 증명서 사슬 만들기: 가짜 루트 → 중간 → 기기 열쇠(키 증명 확장 포함).
// 진짜 폰이 만드는 것과 같은 모양(DER)으로 만들어, 서버의 확인 코드를 진짜처럼 시험한다.
import { generateKeyPairSync, createSign } from 'node:crypto';

const lenBytes = (n) => (n < 128 ? [n] : n < 256 ? [0x81, n] : n < 65536 ? [0x82, n >> 8, n & 255] : [0x83, n >> 16, (n >> 8) & 255, n & 255]);
const b128 = (n) => {
  const out = [n & 0x7f];
  n = Math.floor(n / 128);
  while (n) {
    out.unshift((n & 0x7f) | 0x80);
    n = Math.floor(n / 128);
  }
  return out;
};
export const tlv = (tag, ...parts) => {
  const body = Buffer.concat(parts.map((p) => Buffer.from(p)));
  return Buffer.concat([Buffer.from(typeof tag === 'number' ? [tag] : tag), Buffer.from(lenBytes(body.length)), body]);
};
const ctx = (n) => (n < 31 ? [0xa0 | n] : [0xbf, ...b128(n)]);
const intBytes = (b) => tlv(0x02, b[0] & 0x80 ? Buffer.concat([Buffer.from([0]), b]) : b);
const int = (n) => {
  let h = n.toString(16);
  if (h.length % 2) h = '0' + h;
  return intBytes(Buffer.from(h, 'hex'));
};
const oid = (s) => {
  const p = s.split('.').map(Number);
  return tlv(0x06, Buffer.from([p[0] * 40 + p[1], ...p.slice(2).flatMap(b128)]));
};
const octet = (b) => tlv(0x04, b);
const seq = (...x) => tlv(0x30, ...x);
const set = (...x) => tlv(0x31, ...x);
const bool = (v) => tlv(0x01, Buffer.from([v ? 0xff : 0]));
const enumv = (n) => tlv(0x0a, Buffer.from([n]));
const bitstr = (b) => tlv(0x03, Buffer.concat([Buffer.from([0]), b]));
const utc = (s) => tlv(0x17, Buffer.from(s));
const name = (cn) => seq(set(seq(oid('2.5.4.3'), tlv(0x0c, Buffer.from(cn)))));

export const ecKey = () => generateKeyPairSync('ec', { namedCurve: 'P-256' });
export const spkiOf = (pub) => pub.export({ type: 'spki', format: 'der' });

function cert({ serial, issuer, subject, spki, signer, extensions = [] }) {
  const alg = seq(oid('1.2.840.10045.4.3.2'));
  const tbs = seq(
    tlv(ctx(0), int(2)),
    intBytes(serial),
    alg,
    name(issuer),
    seq(utc('200101000000Z'), utc('491231235959Z')),
    name(subject),
    spki,
    ...(extensions.length ? [tlv(ctx(3), seq(...extensions))] : []),
  );
  return seq(tbs, alg, bitstr(createSign('sha256').update(tbs).sign(signer)));
}

/** 폰 보안 칩이 만드는 키 증명 내용(KeyDescription) */
export function keyDescription({ challenge, securityLevel = 1, locked = true, bootState = 0, pkg, signer }) {
  const appId = seq(set(seq(octet(Buffer.from(pkg)), int(1))), set(octet(Buffer.from(signer, 'hex'))));
  const rot = seq(octet(Buffer.alloc(32, 1)), bool(locked), enumv(bootState), octet(Buffer.alloc(32, 2)));
  const appIdEntry = tlv(ctx(709), octet(appId));
  const hwList = [tlv(ctx(1), set(int(2))), tlv(ctx(2), int(3)), tlv(ctx(704), rot)];
  const sw = securityLevel ? seq(appIdEntry) : seq(appIdEntry, ...hwList);
  const hw = securityLevel ? seq(...hwList) : seq();
  return seq(int(300), enumv(securityLevel), int(300), enumv(securityLevel), octet(Buffer.from(challenge)), octet(Buffer.alloc(0)), sw, hw);
}

/**
 * 사슬을 만든다. 돌려주는 것: chain(base64 DER, 기기 열쇠부터), rootSpki, device(기기 열쇠 쌍), serials.
 * opts 로 보안 수준·잠금·부팅 상태·앱 이름·서명 지문·일회용 값을 바꿔 틀린 경우를 만든다.
 */
export function makeChain(opts) {
  const root = ecKey();
  const mid = ecKey();
  const device = opts.device || ecKey();
  const rootCert = cert({ serial: Buffer.from('0a01', 'hex'), issuer: '시험 루트', subject: '시험 루트', spki: spkiOf(root.publicKey), signer: root.privateKey });
  const midCert = cert({ serial: Buffer.from('0b02', 'hex'), issuer: '시험 루트', subject: '시험 중간', spki: spkiOf(mid.publicKey), signer: root.privateKey });
  const ext = seq(oid('1.3.6.1.4.1.11129.2.1.17'), octet(keyDescription(opts)));
  const leafCert = cert({ serial: Buffer.from('01', 'hex'), issuer: '시험 중간', subject: '기기 열쇠', spki: spkiOf(device.publicKey), signer: mid.privateKey, extensions: [ext] });
  return {
    chain: [leafCert, midCert, rootCert].map((c) => c.toString('base64')),
    rootSpki: new Uint8Array(spkiOf(root.publicKey)),
    device,
    serials: { leaf: '1', mid: 'b02', root: 'a01' },
  };
}

/** 기기 열쇠로 서명(DER ECDSA, base64) — 안드로이드 Signature("SHA256withECDSA") 와 같은 모양 */
export const signWith = (privateKey, text) => createSign('sha256').update(text).sign(privateKey).toString('base64');
