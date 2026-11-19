#!/usr/bin/env python3
"""Sign a verified Windows installer for the legacy Electron updater.

Keep OGRETMEN_SIGNING_KEY pointing to your private PEM or a 32-byte seed
in hexadecimal. This script never prints or uploads secret material.
"""
import hashlib
import json
import os
from pathlib import Path

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

APP = "OgretmenAsistani"


def main() -> None:
    version = os.environ.get("OGRETMEN_VERSION", "1.0.17")
    if not __import__("re").fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+", version):
        raise SystemExit("Invalid version.")
    installer = Path(f"{APP}-{version}-Setup-x64.exe")
    if not installer.is_file():
        raise SystemExit(f"Missing installer: {installer}")
    key_name = os.environ.get("OGRETMEN_SIGNING_KEY")
    if not key_name:
        raise SystemExit("Set OGRETMEN_SIGNING_KEY to a private PEM or release.key path.")
    content = Path(key_name).read_bytes()
    if content.startswith(b"-----BEGIN"):
        key = serialization.load_pem_private_key(content, password=None)
    else:
        key = Ed25519PrivateKey.from_private_bytes(bytes.fromhex(content.decode("ascii").strip()))
    if not isinstance(key, Ed25519PrivateKey):
        raise SystemExit("Signing key must be Ed25519.")
    old_manifest = Path("OgretmenAsistani-1.0.0-manifest.json")
    old_signature = Path("OgretmenAsistani-1.0.0-manifest.json.sig")
    if not old_manifest.is_file() or not old_signature.is_file():
        raise SystemExit("Place the original 1.0.0 manifest and .sig files next to this script.")
    try:
        old_sig = bytes.fromhex(old_signature.read_text(encoding="ascii").strip())
        key.public_key().verify(old_sig, old_manifest.read_bytes())
    except Exception as exc:
        raise SystemExit("Key does not verify the original v1.0.0 manifest signature.") from exc

    data = installer.read_bytes()
    sha = hashlib.sha256(data).hexdigest()
    checksum_file = Path(str(installer) + ".sha256")
    if not checksum_file.is_file() or sha not in checksum_file.read_text(encoding="ascii").lower():
        raise SystemExit("Installer SHA-256 does not match checksum file.")
    manifest = {
        "app": APP,
        "name": installer.name,
        "schema": 1,
        "sha256": sha,
        "size": len(data),
        "tag": f"{APP}-v{version}",
        "version": version,
    }
    raw = (json.dumps(manifest, ensure_ascii=True, separators=(",", ":")) + "\n").encode("ascii")
    signature = key.sign(raw)
    key.public_key().verify(signature, raw)
    Path(f"{APP}-{version}-manifest.json").write_bytes(raw)
    Path(f"{APP}-{version}-manifest.json.sig").write_bytes(signature.hex().encode("ascii") + b"\n")
    print("Manifest and signature created and verified against the legacy updater format.")
    print("SHA-256:", sha)


if __name__ == "__main__":
    main()
