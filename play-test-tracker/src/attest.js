// 안드로이드 키 증명(Key Attestation) 확인.
// 팀원 앱이 폰 보안 칩에 만든 기기 열쇠의 증명서 사슬을 받아 아래를 본다.
// - 사슬이 구글 루트까지 이어지는지(각 증명서를 윗 증명서 열쇠로 확인)
// - 열쇠가 보안 칩(TEE·StrongBox) 안에 있는지
// - 폰 부팅이 검증됐고 잠겨 있는지(루팅·변조 폰이 아닌지)
// - 증명서 안의 앱 이름·서명 지문이 우리 앱인지
// - 서버가 준 일회용 값(challenge)이 들어 있는지
// - 구글 폐기 목록에 없는지
// 기준 문서: developer.android.com/privacy-and-security/security-key-attestation,
//            source.android.com/docs/security/features/keystore/attestation#schema

export const ATTEST_OID = '1.3.6.1.4.1.11129.2.1.17';
const OID_RSA = '1.2.840.113549.1.1.1';
const OID_EC = '1.2.840.10045.2.1';
const OID_P256 = '1.2.840.10045.3.1.7';
const HASH = {
  '1.2.840.113549.1.1.11': 'SHA-256',
  '1.2.840.113549.1.1.12': 'SHA-384',
  '1.2.840.113549.1.1.13': 'SHA-512',
  '1.2.840.10045.4.3.2': 'SHA-256',
  '1.2.840.10045.4.3.3': 'SHA-384',
  '1.2.840.10045.4.3.4': 'SHA-512',
};
const CURVE = { '1.2.840.10045.3.1.7': ['P-256', 32], '1.3.132.0.34': ['P-384', 48], '1.3.132.0.35': ['P-521', 66] };

export class AttestError extends Error {}

// ───────── DER 읽기 ─────────
function node(buf, off) {
  if (off >= buf.length) throw new AttestError('증명서 모양이 잘못됐습니다(끝).');
  const first = buf[off];
  let p = off + 1;
  let tag = first & 0x1f;
  if (tag === 0x1f) {
    tag = 0;
    for (let i = 0; ; i++) {
      if (i > 3 || p >= buf.length) throw new AttestError('증명서 모양이 잘못됐습니다(꼬리표).');
      const b = buf[p++];
      tag = tag * 128 + (b & 0x7f);
      if (!(b & 0x80)) break;
    }
  }
  if (p >= buf.length) throw new AttestError('증명서 모양이 잘못됐습니다(길이).');
  let len = buf[p++];
  if (len & 0x80) {
    const n = len & 0x7f;
    if (n < 1 || n > 4) throw new AttestError('증명서 모양이 잘못됐습니다(길이 형식).');
    len = 0;
    for (let i = 0; i < n; i++) {
      if (p >= buf.length) throw new AttestError('증명서 모양이 잘못됐습니다(길이).');
      len = len * 256 + buf[p++];
    }
  }
  const end = p + len;
  if (end > buf.length) throw new AttestError('증명서 모양이 잘못됐습니다(넘침).');
  return { cls: first >> 6, constructed: (first & 0x20) !== 0, tag, raw: buf.subarray(off, end), value: buf.subarray(p, end), end };
}

export function parseDer(buf) {
  const n = node(buf, 0);
  if (n.end !== buf.length) throw new AttestError('증명서 뒤에 남는 바이트가 있습니다.');
  return n;
}

export function kids(n) {
  const out = [];
  let p = 0;
  while (p < n.value.length) {
    const c = node(n.value, p);
    out.push(c);
    p = c.end;
  }
  return out;
}

const universal = (n, tag) => n && n.cls === 0 && n.tag === tag;
function need(n, tag, what) {
  if (!universal(n, tag)) throw new AttestError(`증명서의 ${what} 모양이 잘못됐습니다.`);
  return n;
}

export function oidStr(v) {
  const out = [];
  let x = 0;
  for (let i = 0; i < v.length; i++) {
    x = x * 128 + (v[i] & 0x7f);
    if (!(v[i] & 0x80)) {
      if (!out.length) {
        const a = x < 40 ? 0 : x < 80 ? 1 : 2;
        out.push(a, x - a * 40);
      } else out.push(x);
      x = 0;
    }
  }
  return out.join('.');
}

/** 작은 양의 정수(판 번호·열거 값) */
function small(v) {
  if (v.length > 6) throw new AttestError('증명서의 숫자가 너무 큽니다.');
  let x = 0;
  for (const b of v) x = x * 256 + b;
  return x;
}

export const hex = (v) => [...v].map((b) => b.toString(16).padStart(2, '0')).join('');

/** 폐기 목록과 같은 모양의 일련번호: 소문자 16진수, 앞의 0 은 뺀다 */
function serialHex(v) {
  return hex(v).replace(/^0+(?=.)/, '');
}

const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

export function b64bytes(s) {
  const t = String(s || '').replace(/-/g, '+').replace(/_/g, '/').replace(/\s+/g, '');
  const bin = atob(t + '='.repeat((4 - (t.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
export const bytesB64 = (u) => btoa(String.fromCharCode(...u));

// ───────── X.509 ─────────
export function parseCert(bytes) {
  const cert = need(parseDer(bytes), 16, '겉');
  const [tbs, sigAlg, sigVal] = kids(cert);
  need(tbs, 16, '본문');
  const t = kids(tbs);
  let i = 0;
  if (t[0] && t[0].cls === 2 && t[0].tag === 0) i++; // 판(version)
  const serial = need(t[i++], 2, '일련번호');
  i++; // 서명 방식(겉의 것과 같다)
  const issuer = need(t[i++], 16, '발급자');
  i++; // 유효 기간: 기기 증명서는 기간이 엉뚱한 경우가 있어 보지 않는다(구글 안내)
  const subject = need(t[i++], 16, '주인');
  const spki = need(t[i++], 16, '공개 키');
  const exts = new Map();
  for (; i < t.length; i++) {
    if (t[i].cls === 2 && t[i].tag === 3) {
      for (const e of kids(need(kids(t[i])[0], 16, '확장'))) {
        const ek = kids(e);
        exts.set(oidStr(need(ek[0], 6, '확장 이름').value), need(ek[ek.length - 1], 4, '확장 값').value);
      }
    }
  }
  const alg = kids(need(kids(spki)[0], 16, '열쇠 종류'));
  const bits = need(sigVal, 3, '서명');
  return {
    tbs: tbs.raw,
    sigAlg: oidStr(need(kids(sigAlg)[0], 6, '서명 방식').value),
    sig: bits.value.subarray(1),
    serial: serialHex(serial.value),
    issuer: issuer.raw,
    subject: subject.raw,
    spki: spki.raw,
    keyAlg: oidStr(alg[0].value),
    curve: universal(alg[1], 6) ? oidStr(alg[1].value) : '',
    exts,
  };
}

/** ECDSA 서명(DER)을 WebCrypto 가 받는 r||s 로 바꾼다 */
export function ecdsaDerToRaw(sig, size) {
  const [r, s] = kids(need(parseDer(sig), 16, 'ECDSA 서명'));
  const out = new Uint8Array(size * 2);
  const put = (v, at) => {
    let b = v;
    while (b.length > size && b[0] === 0) b = b.subarray(1);
    if (b.length > size) throw new AttestError('ECDSA 서명 길이가 맞지 않습니다.');
    out.set(b, at + size - b.length);
  };
  put(need(r, 2, 'ECDSA r').value, 0);
  put(need(s, 2, 'ECDSA s').value, size);
  return out;
}

/** 공개 키(SPKI)로 서명을 확인한다. RSA(PKCS#1 v1.5)와 ECDSA 를 받는다. */
export async function verifyWith(spki, keyAlg, curve, sigAlg, data, sig) {
  const hash = HASH[sigAlg];
  if (!hash) throw new AttestError(`모르는 서명 방식입니다(${sigAlg}).`);
  if (keyAlg === OID_RSA) {
    if (!sigAlg.startsWith('1.2.840.113549.1.1.')) return false;
    const key = await crypto.subtle.importKey('spki', spki, { name: 'RSASSA-PKCS1-v1_5', hash }, false, ['verify']);
    return crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, sig, data);
  }
  if (keyAlg === OID_EC) {
    const c = CURVE[curve];
    if (!c || !sigAlg.startsWith('1.2.840.10045.4.3.')) return false;
    const key = await crypto.subtle.importKey('spki', spki, { name: 'ECDSA', namedCurve: c[0] }, false, ['verify']);
    return crypto.subtle.verify({ name: 'ECDSA', hash }, key, ecdsaDerToRaw(sig, c[1]), data);
  }
  throw new AttestError('모르는 열쇠 종류입니다.');
}

// ───────── 구글 루트(신뢰의 시작) ─────────
// 지금 쓰는 루트 두 개의 공개 키. RSA 루트는 여러 번 새로 발급됐지만 열쇠는 같다.
// ML-DSA 루트는 양자 내성 열쇠 전용이라 EC P-256 기기 열쇠에는 쓰이지 않는다.
const GOOGLE_ROOTS_PEM = [
  // RSA 루트(2022-03-20 ~ 2042-03-15)
  `MIIFHDCCAwSgAwIBAgIJAPHBcqaZ6vUdMA0GCSqGSIb3DQEBCwUAMBsxGTAXBgNV
BAUTEGY5MjAwOWU4NTNiNmIwNDUwHhcNMjIwMzIwMTgwNzQ4WhcNNDIwMzE1MTgw
NzQ4WjAbMRkwFwYDVQQFExBmOTIwMDllODUzYjZiMDQ1MIICIjANBgkqhkiG9w0B
AQEFAAOCAg8AMIICCgKCAgEAr7bHgiuxpwHsK7Qui8xUFmOr75gvMsd/dTEDDJdS
Sxtf6An7xyqpRR90PL2abxM1dEqlXnf2tqw1Ne4Xwl5jlRfdnJLmN0pTy/4lj4/7
tv0Sk3iiKkypnEUtR6WfMgH0QZfKHM1+di+y9TFRtv6y//0rb+T+W8a9nsNL/ggj
nar86461qO0rOs2cXjp3kOG1FEJ5MVmFmBGtnrKpa73XpXyTqRxB/M0n1n/W9nGq
C4FSYa04T6N5RIZGBN2z2MT5IKGbFlbC8UrW0DxW7AYImQQcHtGl/m00QLVWutHQ
oVJYnFPlXTcHYvASLu+RhhsbDmxMgJJ0mcDpvsC4PjvB+TxywElgS70vE0XmLD+O
JtvsBslHZvPBKCOdT0MS+tgSOIfga+z1Z1g7+DVagf7quvmag8jfPioyKvxnK/Eg
sTUVi2ghzq8wm27ud/mIM7AY2qEORR8Go3TVB4HzWQgpZrt3i5MIlCaY504LzSRi
igHCzAPlHws+W0rB5N+er5/2pJKnfBSDiCiFAVtCLOZ7gLiMm0jhO2B6tUXHI/+M
RPjy02i59lINMRRev56GKtcd9qO/0kUJWdZTdA2XoS82ixPvZtXQpUpuL12ab+9E
aDK8Z4RHJYYfCT3Q5vNAXaiWQ+8PTWm2QgBR/bkwSWc+NpUFgNPN9PvQi8WEg5Um
AGMCAwEAAaNjMGEwHQYDVR0OBBYEFDZh4QB8iAUJUYtEbEf/GkzJ6k8SMB8GA1Ud
IwQYMBaAFDZh4QB8iAUJUYtEbEf/GkzJ6k8SMA8GA1UdEwEB/wQFMAMBAf8wDgYD
VR0PAQH/BAQDAgIEMA0GCSqGSIb3DQEBCwUAA4ICAQB8cMqTllHc8U+qCrOlg3H7
174lmaCsbo/bJ0C17JEgMLb4kvrqsXZs01U3mB/qABg/1t5Pd5AORHARs1hhqGIC
W/nKMav574f9rZN4PC2ZlufGXb7sIdJpGiO9ctRhiLuYuly10JccUZGEHpHSYM2G
tkgYbZba6lsCPYAAP83cyDV+1aOkTf1RCp/lM0PKvmxYN10RYsK631jrleGdcdkx
oSK//mSQbgcWnmAEZrzHoF1/0gso1HZgIn0YLzVhLSA/iXCX4QT2h3J5z3znluKG
1nv8NQdxei2DIIhASWfu804CA96cQKTTlaae2fweqXjdN1/v2nqOhngNyz1361mF
mr4XmaKH/ItTwOe72NI9ZcwS1lVaCvsIkTDCEXdm9rCNPAY10iTunIHFXRh+7KPz
lHGewCq/8TOohBRn0/NNfh7uRslOSZ/xKbN9tMBtw37Z8d2vvnXq/YWdsm1+JLVw
n6yYD/yacNJBlwpddla8eaVMjsF6nBnIgQOf9zKSe06nSTqvgwUHosgOECZJZ1Eu
zbH4yswbt02tKtKEFhx+v+OTge/06V+jGsqTWLsfrOCNLuA8H++z+pUENmpqnnHo
vaI47gC+TNpkgYGkkBT6B/m/U01BuOBBTzhIlMEZq9qkDWuM2cA5kW5V3FJUcfHn
w1IdYIg2Wxg7yHcQZemFQg==`,
  // EC P-384 루트(2025-07-17 ~ 2035-07-15)
  `MIICIjCCAaigAwIBAgIRAISp0Cl7DrWK5/8OgN52BgUwCgYIKoZIzj0EAwMwUjEc
MBoGA1UEAwwTS2V5IEF0dGVzdGF0aW9uIENBMTEQMA4GA1UECwwHQW5kcm9pZDET
MBEGA1UECgwKR29vZ2xlIExMQzELMAkGA1UEBhMCVVMwHhcNMjUwNzE3MjIzMjE4
WhcNMzUwNzE1MjIzMjE4WjBSMRwwGgYDVQQDDBNLZXkgQXR0ZXN0YXRpb24gQ0Ex
MRAwDgYDVQQLDAdBbmRyb2lkMRMwEQYDVQQKDApHb29nbGUgTExDMQswCQYDVQQG
EwJVUzB2MBAGByqGSM49AgEGBSuBBAAiA2IABCPaI3FO3z5bBQo8cuiEas4HjqCt
G/mLFfRT0MsIssPBEEU5Cfbt6sH5yOAxqEi5QagpU1yX4HwnGb7OtBYpDTB57uH5
Eczm34A5FNijV3s0/f0UPl7zbJcTx6xwqMIRq6NCMEAwDwYDVR0TAQH/BAUwAwEB
/zAOBgNVHQ8BAf8EBAMCAQYwHQYDVR0OBBYEFFIyuyz7RkOb3NaBqQ5lZuA0QepA
MAoGCCqGSM49BAMDA2gAMGUCMETfjPO/HwqReR2CS7p0ZWoD/LHs6hDi422opifH
EUaYLxwGlT9SLdjkVpz0UUOR5wIxAIoGyxGKRHVTpqpGRFiJtQEOOTp/+s1GcxeY
uR2zh/80lQyu9vAFCj6E4AXc+osmRg==`,
];
let googleRoots = null;
export function googleRootKeys() {
  if (!googleRoots) googleRoots = GOOGLE_ROOTS_PEM.map((p) => parseCert(b64bytes(p)).spki);
  return googleRoots;
}

// ───────── 키 증명 내용(KeyDescription) ─────────
function authList(n) {
  const m = new Map();
  for (const k of kids(need(n, 16, '권한 목록'))) if (k.cls === 2) m.set(k.tag, kids(k)[0]);
  return m;
}

export function parseKeyDescription(bytes) {
  const f = kids(need(parseDer(bytes), 16, '증명 내용'));
  if (f.length < 8) throw new AttestError('증명 내용이 모자랍니다.');
  return {
    attestationVersion: small(f[0].value),
    securityLevel: small(f[1].value), // 0 소프트웨어, 1 보안 칩(TEE), 2 StrongBox
    keymintVersion: small(f[2].value),
    keymintSecurityLevel: small(f[3].value),
    challenge: need(f[4], 4, '일회용 값').value,
    sw: authList(f[6]),
    hw: authList(f[7]),
  };
}

function rootOfTrust(n) {
  const k = kids(need(n, 16, '부팅 정보'));
  return { deviceLocked: need(k[1], 1, '잠금 여부').value[0] !== 0, verifiedBootState: small(need(k[2], 10, '부팅 상태').value) }; // 0 = 검증됨
}

function applicationId(octet) {
  const [pkgs, sigs] = kids(need(parseDer(need(octet, 4, '앱 정보').value), 16, '앱 정보'));
  const dec = new TextDecoder();
  return {
    packages: kids(pkgs).map((p) => dec.decode(need(kids(p)[0], 4, '앱 이름').value)),
    signers: kids(sigs).map((s) => hex(need(s, 4, '앱 서명').value)),
  };
}

/**
 * 증명서 사슬(맨 앞이 기기 열쇠, 맨 뒤가 루트, 각 항목은 DER 를 base64 로)을 확인하고
 * 기기 열쇠 공개 키(SPKI base64)와 보안 수준을 돌려준다. 틀리면 AttestError.
 * - roots: 믿는 루트 공개 키(SPKI 바이트). 기본은 구글 루트.
 * - revoked: 폐기된 일련번호(Set). 구글 폐기 목록에서 받는다.
 * - dev: 내 컴퓨터 에뮬레이터 시험용(소프트웨어 열쇠·모르는 루트·잠금 해제 폰을 받는다). 운영에서는 절대 켜지 않는다.
 */
export async function verifyAttestation(chain, { challenge, packageName, signer, roots = googleRootKeys(), revoked = new Set(), dev = false }) {
  if (!Array.isArray(chain) || chain.length < 2 || chain.length > 10) throw new AttestError('증명서 사슬이 없거나 모양이 이상합니다.');
  const certs = chain.map((c) => parseCert(b64bytes(c)));
  for (let i = 0; i < certs.length - 1; i++) {
    if (!same(certs[i].issuer, certs[i + 1].subject)) throw new AttestError('증명서 사슬 순서가 맞지 않습니다.');
    const up = certs[i + 1];
    if (!(await verifyWith(up.spki, up.keyAlg, up.curve, certs[i].sigAlg, certs[i].tbs, certs[i].sig))) throw new AttestError('증명서 서명이 맞지 않습니다.');
  }
  const top = certs[certs.length - 1];
  let trusted = roots.some((k) => same(k, top.spki));
  if (!trusted) {
    // 루트를 빼고 보낸 사슬이면 맨 위 증명서가 구글 루트로 서명됐는지 본다
    for (const k of roots) {
      const r = parseDerKeyInfo(k);
      if (await verifyWith(k, r.keyAlg, r.curve, top.sigAlg, top.tbs, top.sig).catch(() => false)) trusted = true;
    }
  }
  if (!trusted && !dev) throw new AttestError('구글 증명서로 이어지지 않습니다.');
  for (const c of certs) if (revoked.has(c.serial)) throw new AttestError('구글이 폐기한 증명서입니다.');

  const leaf = certs[0];
  if (leaf.keyAlg !== OID_EC || leaf.curve !== OID_P256) throw new AttestError('기기 열쇠 종류가 다릅니다.');
  const ext = leaf.exts.get(ATTEST_OID);
  if (!ext) throw new AttestError('키 증명 내용이 없습니다.');
  const kd = parseKeyDescription(ext);
  if (!same(kd.challenge, challenge)) throw new AttestError('일회용 값이 다릅니다. 다시 시도해 주십시오.');
  if (kd.securityLevel < 1 && !dev) throw new AttestError('보안 칩 안에 만든 열쇠가 아닙니다.');
  const rotNode = kd.hw.get(704) || (dev ? kd.sw.get(704) : null);
  if (!rotNode) throw new AttestError('폰 부팅 정보가 없습니다.');
  const rot = rootOfTrust(rotNode);
  if (!dev && (!rot.deviceLocked || rot.verifiedBootState !== 0)) throw new AttestError('잠금이 풀렸거나 변조된 폰에서는 쓸 수 없습니다.');
  const aidNode = kd.sw.get(709) || kd.hw.get(709);
  if (!aidNode) throw new AttestError('증명서에 앱 정보가 없습니다.');
  const app = applicationId(aidNode);
  if (!app.packages.includes(packageName)) throw new AttestError('테트라이더스 관리자앱에서 만든 열쇠가 아닙니다.');
  if (!app.signers.includes(String(signer).toLowerCase().replace(/[^0-9a-f]/g, ''))) throw new AttestError('테트라이더스 관리자앱의 서명이 아닙니다.');
  return {
    publicKey: bytesB64(leaf.spki),
    securityLevel: kd.securityLevel,
    deviceLocked: rot.deviceLocked,
    verifiedBootState: rot.verifiedBootState,
    trustedRoot: trusted,
  };
}

function parseDerKeyInfo(spki) {
  const alg = kids(kids(parseDer(spki))[0]);
  return { keyAlg: oidStr(alg[0].value), curve: universal(alg[1], 6) ? oidStr(alg[1].value) : '' };
}

/** 구글 폐기 목록(https://android.googleapis.com/attestation/status)에서 폐기·정지된 일련번호 */
export async function fetchRevoked(fetcher = fetch) {
  const res = await fetcher('https://android.googleapis.com/attestation/status', { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new AttestError(`구글 폐기 목록을 받지 못했습니다(${res.status}). 잠시 뒤 다시 시도해 주십시오.`);
  const j = await res.json();
  return new Set(Object.keys(j?.entries || {}).map((k) => k.toLowerCase()));
}

/** 기기 열쇠(EC P-256, SPKI base64)로 만든 서명(DER, base64)을 확인한다 */
export async function verifyDeviceSig(publicKeyB64, data, sigB64) {
  try {
    const key = await crypto.subtle.importKey('spki', b64bytes(publicKeyB64), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, ecdsaDerToRaw(b64bytes(sigB64), 32), new TextEncoder().encode(data));
  } catch {
    return false;
  }
}
