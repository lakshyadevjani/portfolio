// Browser Web Crypto API. No cryptographic primitives implemented by hand.
const enc = new TextEncoder();
const dec = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
const ALG = { name: 'RSA-OAEP', hash: 'SHA-256' };
const MAX_MESSAGE = 64 * 1024;
const MAX_TOKEN = 90000;
const ALLOWED_MODULI = [2048, 3072, 4096];
const HEADER = '{"alg":"RSA-OAEP-256","enc":"A256GCM"}';
function subtle() {
  if (!globalThis.crypto?.subtle) throw new Error('Web Crypto requires HTTPS or localhost.');
  return globalThis.crypto.subtle;
}
function arrayBufferToBase64(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let s = '';
  for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s);
}
function base64ToArrayBuffer(value, maximum = MAX_TOKEN) {
  if (typeof value !== 'string' || value.length > maximum + 4096) throw new Error('Invalid or oversized Base64 value.');
  const s = value.replace(/\s/g, '');
  if (!s || s.length > maximum || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(s))
    throw new Error('Invalid Base64 value.');
  const bytes = Uint8Array.from(atob(s), c => c.charCodeAt(0));
  if (arrayBufferToBase64(bytes) !== s) throw new Error('Noncanonical Base64 value.');
  return bytes.buffer;
}
function toBase64Url(bytes) { return arrayBufferToBase64(bytes).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_'); }
function fromBase64Url(s, max = MAX_TOKEN) {
  if (typeof s !== 'string' || !s.length || s.length > max || !/^[A-Za-z0-9_-]+$/.test(s) || s.length % 4 === 1) throw new Error('Invalid JWE field.');
  const bytes = new Uint8Array(base64ToArrayBuffer(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - s.length % 4) % 4), max + 4));
  if (toBase64Url(bytes) !== s) throw new Error('Invalid JWE field.');
  return bytes;
}
function checkKey(key, type, usage) {
  if (!key || key.type !== type || key.algorithm?.name !== ALG.name || key.algorithm?.hash?.name !== ALG.hash ||
      !ALLOWED_MODULI.includes(key.algorithm.modulusLength) ||
      arrayBufferToBase64(key.algorithm.publicExponent) !== 'AQAB' || !key.usages.includes(usage))
    throw new Error('Use an RSA-OAEP SHA-256 key (2048, 3072 or 4096 bits; exponent 65537).');
  return key;
}
function keyBytes(value, type) {
  if (typeof value !== 'string' || value.length > 20000) throw new Error('Invalid or oversized key.');
  const s = value.trim();
  if (s.startsWith('-----')) {
    const label = type === 'public' ? 'PUBLIC KEY' : 'PRIVATE KEY';
    const start = '-----BEGIN ' + label + '-----', end = '-----END ' + label + '-----';
    if (!s.startsWith(start) || !s.endsWith(end)) throw new Error('Use SPKI PUBLIC KEY or unencrypted PKCS#8 PRIVATE KEY PEM.');
    return base64ToArrayBuffer(s.slice(start.length, -end.length), 16000);
  }
  return base64ToArrayBuffer(s, 16000);
}
async function generateRsaKeyPair(modulusLength = 2048) {
  if (!ALLOWED_MODULI.includes(modulusLength)) throw new Error('Choose a supported key size.');
  return subtle().generateKey({ ...ALG, modulusLength, publicExponent: new Uint8Array([1, 0, 1]) }, true, ['encrypt', 'decrypt']);
}
async function exportPublicKeyBase64(key) { return arrayBufferToBase64(await subtle().exportKey('spki', checkKey(key, 'public', 'encrypt'))); }
async function exportPrivateKeyBase64(key) { return arrayBufferToBase64(await subtle().exportKey('pkcs8', checkKey(key, 'private', 'decrypt'))); }
const pem = (b64, label) => '-----BEGIN ' + label + '-----\n' + b64.match(/.{1,64}/g).join('\n') + '\n-----END ' + label + '-----\n';
async function exportPublicKeyPem(key) { return pem(await exportPublicKeyBase64(key), 'PUBLIC KEY'); }
async function exportPrivateKeyPem(key) { return pem(await exportPrivateKeyBase64(key), 'PRIVATE KEY'); }
async function importPublicKey(value) {
  return checkKey(await subtle().importKey('spki', keyBytes(value, 'public'), ALG, true, ['encrypt']), 'public', 'encrypt');
}
async function importPrivateKey(value) {
  return checkKey(await subtle().importKey('pkcs8', keyBytes(value, 'private'), ALG, true, ['decrypt']), 'private', 'decrypt');
}
async function publicFingerprint(key) {
  const data = await subtle().exportKey('spki', checkKey(key, 'public', 'encrypt'));
  return Array.from(new Uint8Array(await subtle().digest('SHA-256', data)), x => x.toString(16).padStart(2, '0')).join(':');
}
function oaepLimit(key) { return checkKey(key, 'public', 'encrypt').algorithm.modulusLength / 8 - 2 * 32 - 2; }
function messageBytes(text, max) {
  if (typeof text !== 'string' || !text.length || text.length > max) throw new Error('Message must be 1–' + max + ' UTF-8 bytes.');
  if (text.isWellFormed?.() === false) throw new Error('Use well-formed Unicode text.');
  const bytes = enc.encode(text);
  if (bytes.length > max) throw new Error('Message exceeds the ' + max + '-byte UTF-8 limit.');
  return bytes;
}
async function encryptDirect(key, text) {
  const bytes = messageBytes(text, oaepLimit(key));
  return arrayBufferToBase64(await subtle().encrypt({name:'RSA-OAEP'}, key, bytes));
}
async function decryptDirect(key, ciphertext) {
  checkKey(key, 'private', 'decrypt');
  try {
    const bytes = base64ToArrayBuffer(ciphertext, 1024);
    if (bytes.byteLength !== key.algorithm.modulusLength / 8) throw new Error('Wrong length');
    return dec.decode(await subtle().decrypt({name:'RSA-OAEP'}, key, bytes));
  } catch { throw new Error('Decryption failed: wrong key, invalid ciphertext or damaged data.'); }
}
// Legacy exported API: accepts original raw SPKI/PKCS#8 Base64 values as before.
async function encryptText(publicKeyBase64, text) { return encryptDirect(await importPublicKey(publicKeyBase64), text); }
async function decryptText(privateKeyBase64, ciphertext) { return decryptDirect(await importPrivateKey(privateKeyBase64), ciphertext); }
// Restricted JWE Compact profile (RFC 7516/7518): RSA-OAEP-256 + A256GCM only.
async function encryptHybrid(key, text) {
  checkKey(key, 'public', 'encrypt');
  const plain = messageBytes(text, MAX_MESSAGE), protectedHeader = toBase64Url(enc.encode(HEADER));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cek = await subtle().generateKey({name:'AES-GCM',length:256}, true, ['encrypt']);
  const raw = new Uint8Array(await subtle().exportKey('raw',cek));
  let wrapped;
  try { wrapped=await subtle().encrypt({name:'RSA-OAEP'},key,raw); } finally { raw.fill(0); }
  const combined = new Uint8Array(await subtle().encrypt({name:'AES-GCM',iv,additionalData:enc.encode(protectedHeader),tagLength:128},cek,plain));
  // Web Crypto returns ciphertext followed by tag; JWE stores these separately.
  return [protectedHeader,toBase64Url(wrapped),toBase64Url(iv),toBase64Url(combined.subarray(0,-16)),toBase64Url(combined.subarray(-16))].join('.');
}
async function decryptHybrid(key, token) {
  checkKey(key, 'private', 'decrypt');
  try {
    if (typeof token !== 'string' || token.length > MAX_TOKEN) throw new Error('Invalid token');
    const parts=token.trim().split('.');
    if (parts.length !== 5) throw new Error('Invalid token');
    const [h,w,i,c,t]=parts;
    // Only these literal algorithm names; no compression, extensions or other algorithms.
    const headerText = dec.decode(fromBase64Url(h, 256));
    const hdr = JSON.parse(headerText);
    if (!hdr || Object.keys(hdr).length !== 2 || hdr.alg !== 'RSA-OAEP-256' || hdr.enc !== 'A256GCM' ||
        !/^\s*\{\s*(?:"alg"\s*:\s*"RSA-OAEP-256"\s*,\s*"enc"\s*:\s*"A256GCM"|"enc"\s*:\s*"A256GCM"\s*,\s*"alg"\s*:\s*"RSA-OAEP-256")\s*\}\s*$/.test(headerText)) throw new Error('Unsupported header');
    const wrapped=fromBase64Url(w,1024),iv=fromBase64Url(i,32),cipher=fromBase64Url(c,MAX_TOKEN),tag=fromBase64Url(t,32);
    if(wrapped.length!==key.algorithm.modulusLength/8||iv.length!==12||tag.length!==16||cipher.length>MAX_MESSAGE)throw new Error('Invalid fields');
    const raw=new Uint8Array(await subtle().decrypt({name:'RSA-OAEP'},key,wrapped));
    let aes;
    try { if(raw.length!==32)throw new Error('Wrong key size'); aes=await subtle().importKey('raw',raw,{name:'AES-GCM'},false,['decrypt']); } finally { raw.fill(0); }
    const combined=new Uint8Array(cipher.length+tag.length);combined.set(cipher);combined.set(tag,cipher.length);
    return dec.decode(await subtle().decrypt({name:'AES-GCM',iv,additionalData:enc.encode(h),tagLength:128},aes,combined));
  } catch { throw new Error('Decryption failed: wrong key, invalid JWE or damaged data.'); }
}
export {arrayBufferToBase64,base64ToArrayBuffer,generateRsaKeyPair,exportPublicKeyBase64,exportPrivateKeyBase64,importPublicKey,importPrivateKey,encryptText,decryptText,exportPublicKeyPem,exportPrivateKeyPem,publicFingerprint,oaepLimit,encryptDirect,decryptDirect,encryptHybrid,decryptHybrid,MAX_MESSAGE};
