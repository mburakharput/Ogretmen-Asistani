'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { VALID_CATEGORIES, sha256 } = require('./database.cjs');

const MAX_FILE_BYTES = 25 * 1024 * 1024; // Yerelde 25 MB'a kadar güvenli saklama

const MIME_BY_EXT = {
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.xls': 'application/vnd.ms-excel',
  '.ods': 'application/vnd.oasis.opendocument.spreadsheet',
  '.csv': 'text/csv; charset=utf-8',
  '.tsv': 'text/tab-separated-values; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.rtf': 'application/rtf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
};

function sanitizeFileName(name) {
  const base = path.basename(String(name || 'dosya')).replace(/[\u0000-\u001f\u007f<>:"/\\|?*]/g, '_').trim();
  return (base || 'dosya').slice(0, 180);
}

function createLocalFileStore(localDb) {
  const filesRoot = path.join(localDb.dataRoot, 'dosyalar');
  fs.mkdirSync(filesRoot, { recursive: true });

  function resolveSafePath(relativePath) {
    const resolved = path.resolve(filesRoot, relativePath);
    const rootWithSep = path.resolve(filesRoot) + path.sep;
    if (!resolved.startsWith(rootWithSep)) {
      throw new Error('Geçersiz dosya yolu engellendi.');
    }
    return resolved;
  }

  /**
   * Bir dosyayı kullanıcının bilgisayarından bir kez kopyalayıp yerel arşive kaydeder.
   * Orijinal dosya sonradan silinse veya taşınsa bile bağlı tüm menüler bu kopyayı kullanır.
   */
  function importFromPath(sourcePath, options = {}) {
    const src = path.resolve(String(sourcePath || ''));
    const stat = fs.statSync(src);
    if (!stat.isFile()) throw new Error('Seçilen yol bir dosya değil.');
    if (stat.size < 1 || stat.size > MAX_FILE_BYTES) {
      throw new Error('Dosya boyutu geçersiz veya 25 MB sınırını aşıyor.');
    }
    const bytes = fs.readFileSync(src);
    const name = sanitizeFileName(options.name || path.basename(src));
    return saveBytes(name, bytes, options.category);
  }

  function saveBytes(rawName, bufferOrBytes, rawCategory = 'document') {
    const bytes = Buffer.isBuffer(bufferOrBytes) ? bufferOrBytes : Buffer.from(bufferOrBytes);
    if (bytes.byteLength < 1 || bytes.byteLength > MAX_FILE_BYTES) {
      throw new Error('Dosya boyutu geçersiz veya 25 MB sınırını aşıyor.');
    }
    const name = sanitizeFileName(rawName);
    const ext = path.extname(name).toLowerCase();
    const mime = MIME_BY_EXT[ext];
    if (!mime) {
      throw new Error(`Desteklenmeyen dosya türü: ${ext || '(uzantısız)'}`);
    }
    const category = VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'document';
    const id = crypto.randomUUID();
    const relativePath = path.join(category, `${id}${ext}`);
    const targetPath = resolveSafePath(relativePath);

    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, bytes, { flag: 'wx' });

    try {
      return localDb.insertFileRecord({
        id,
        name,
        relative_path: relativePath.replace(/\\/g, '/'),
        category,
        mime,
        size: bytes.byteLength,
        sha256: sha256(bytes),
      });
    } catch (error) {
      fs.rmSync(targetPath, { force: true });
      throw error;
    }
  }

  function list(category) {
    return localDb.listFileRecords(category);
  }

  function readFile(id) {
    const record = localDb.getFileRecord(id);
    if (!record) return null;
    const absolutePath = resolveSafePath(record.relative_path);
    const bytes = fs.readFileSync(absolutePath);
    return { record, bytes, absolutePath };
  }

  function remove(id) {
    const record = localDb.getFileRecord(id);
    if (!record) return false;
    const absolutePath = resolveSafePath(record.relative_path);
    fs.rmSync(absolutePath, { force: true });
    return localDb.deleteFileRecord(id);
  }

  return {
    filesRoot,
    importFromPath,
    saveBytes,
    list,
    readFile,
    remove,
    resolveSafePath,
  };
}

module.exports = {
  MAX_FILE_BYTES,
  MIME_BY_EXT,
  sanitizeFileName,
  createLocalFileStore,
};
