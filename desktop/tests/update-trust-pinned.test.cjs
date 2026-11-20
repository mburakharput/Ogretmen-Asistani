'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const {trustedPublicKeyPem} = require('../electron/update-trust.cjs');
const {validateManifest, APP} = require('../electron/update-security.cjs');

test('bundled updater trust key is a valid Ed25519 public key', () => {
  assert.match(trustedPublicKeyPem, /^-----BEGIN PUBLIC KEY-----\n/);
  const key = crypto.createPublicKey(trustedPublicKeyPem);
  assert.equal(key.type, 'public');
  assert.equal(key.asymmetricKeyType, 'ed25519');
});
test('bundle does not embed private signing material', () => {
  assert.doesNotMatch(trustedPublicKeyPem, /PRIVATE KEY|BEGIN OPENSSH/);
});
test('signed manifest rejects an independently generated signing key', () => {
  const {privateKey} = crypto.generateKeyPairSync('ed25519');
  const tag = 'OgretmenAsistani-v1.0.20';
  const content = Buffer.from(JSON.stringify({
    schema:1, app:APP, version:'1.0.20', tag, name:'Teacher-Setup.exe',
    size:8, sha256:'a'.repeat(64)
  }));
  const sig = crypto.sign(null, content, privateKey).toString('hex');
  assert.throws(
    () => validateManifest(content, sig, trustedPublicKeyPem, tag),
    /imzası doğrulanamadı/
  );
});
