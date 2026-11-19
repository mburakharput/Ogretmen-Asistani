'use strict';
// This must be the SAME already-trusted Ed25519 public key used to verify the
// original signed OgretmenAsistani manifest. The supplied source ZIP contains
// no such pinned key. NEVER populate from a release, remote URL, or new key.
// Paste only its PUBLIC PEM bytes after verifying its provenance independently.
// Until then the updater FAILS CLOSED (no download or installer execution).
module.exports = { trustedPublicKeyPem: '' };
