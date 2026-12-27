'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { sha256 } = require('./database.cjs');

/**
 * Tek tıkla tam yerel yedekleme ve geri yükleme (bulut / hesap gerektirmez).
 * Hem ogretmen-asistani.db veritabanını hem dosyalar\ klasörünü SHA-256 doğrulamasıyla paketler.
 */
function exportFullBackup(localDb, targetDir) {
  const backupDir = path.resolve(String(targetDir));
  fs.mkdirSync(backupDir, { recursive: true });

  // SQLite WAL verisini ana dosyaya aktar
  localDb.db.exec('PRAGMA wal_checkpoint(FULL)');

  const dbBytes = fs.readFileSync(localDb.dbPath);
  const dbBackupPath = path.join(backupDir, 'ogretmen-asistani.db');
  fs.writeFileSync(dbBackupPath, dbBytes);

  const filesOutDir = path.join(backupDir, 'dosyalar');
  const fileRecords = localDb.listFileRecords();
  const filesManifest = [];

  for (const rec of fileRecords) {
    const src = path.resolve(localDb.dataRoot, 'dosyalar', rec.relative_path);
    if (!fs.existsSync(src)) continue;
    const dst = path.join(filesOutDir, rec.relative_path);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    const bytes = fs.readFileSync(src);
    fs.writeFileSync(dst, bytes);
    filesManifest.push({
      id: rec.id,
      relative_path: rec.relative_path,
      size: bytes.byteLength,
      sha256: sha256(bytes),
    });
  }

  const manifest = {
    schema: 1,
    app: 'OgretmenAsistani',
    createdAt: new Date().toISOString(),
    database: {
      file: 'ogretmen-asistani.db',
      size: dbBytes.byteLength,
      sha256: sha256(dbBytes),
    },
    files: filesManifest,
  };

  fs.writeFileSync(path.join(backupDir, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
  return manifest;
}

function verifyFullBackup(backupDir) {
  const dir = path.resolve(String(backupDir));
  const manifestPath = path.join(dir, 'manifest.json');
  if (!fs.existsSync(manifestPath)) {
    throw new Error('Yedek manifest.json dosyası bulunamadı.');
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (manifest.schema !== 1 || manifest.app !== 'OgretmenAsistani') {
    throw new Error('Yedek biçimi bu uygulama sürümüyle uyuşmuyor.');
  }

  const dbPath = path.join(dir, manifest.database.file);
  const dbBytes = fs.readFileSync(dbPath);
  if (dbBytes.byteLength !== manifest.database.size || sha256(dbBytes) !== manifest.database.sha256) {
    throw new Error('Veritabanı yedeği bozulmuş (SHA-256 uyuşmuyor).');
  }

  for (const fileEntry of manifest.files || []) {
    const filePath = path.resolve(dir, 'dosyalar', fileEntry.relative_path);
    const rootWithSep = path.resolve(dir, 'dosyalar') + path.sep;
    if (!filePath.startsWith(rootWithSep)) {
      throw new Error('Yedek içinde güvensiz dosya yolu tespit edildi.');
    }
    const bytes = fs.readFileSync(filePath);
    if (bytes.byteLength !== fileEntry.size || sha256(bytes) !== fileEntry.sha256) {
      throw new Error(`Yedek dosyası bozulmuş: ${fileEntry.relative_path}`);
    }
  }

  return manifest;
}

function restoreFullBackup(backupDir, targetDataRoot) {
  const manifest = verifyFullBackup(backupDir);
  const srcDir = path.resolve(String(backupDir));
  const dstRoot = path.resolve(String(targetDataRoot));

  fs.mkdirSync(dstRoot, { recursive: true });
  fs.copyFileSync(path.join(srcDir, manifest.database.file), path.join(dstRoot, 'ogretmen-asistani.db'));

  const dstFilesRoot = path.join(dstRoot, 'dosyalar');
  fs.mkdirSync(dstFilesRoot, { recursive: true });

  for (const fileEntry of manifest.files || []) {
    const src = path.resolve(srcDir, 'dosyalar', fileEntry.relative_path);
    const dst = path.resolve(dstFilesRoot, fileEntry.relative_path);
    const rootWithSep = path.resolve(dstFilesRoot) + path.sep;
    if (!dst.startsWith(rootWithSep)) {
      throw new Error('Hedef klasör dışı dosya yazma engellendi.');
    }
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }

  return { restored: true, files: manifest.files.length, createdAt: manifest.createdAt };
}

module.exports = {
  exportFullBackup,
  verifyFullBackup,
  restoreFullBackup,
};
