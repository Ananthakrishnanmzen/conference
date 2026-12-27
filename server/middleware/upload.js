import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const LOCAL_UPLOAD_DIR = path.resolve(__dirname, '../uploads');

if (!fs.existsSync(LOCAL_UPLOAD_DIR)) {
  fs.mkdirSync(LOCAL_UPLOAD_DIR, { recursive: true });
}

export const PAPER_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
export const PAPER_EXTENSIONS = ['.pdf', '.doc', '.docx'];
export const PAPER_MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export const RECEIPT_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'application/pdf',
];
export const RECEIPT_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.pdf'];
export const RECEIPT_MAX_BYTES = 5 * 1024 * 1024; // 5 MB

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, LOCAL_UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeBase = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40);
    const userId = req.user?.id || 'anon';
    cb(null, `${userId}_${Date.now()}_${safeBase}${ext}`);
  },
});

export function createUploadMiddleware(kind) {
  const isReceipt = kind === 'receipt';
  const allowedMimes = isReceipt ? RECEIPT_MIME_TYPES : PAPER_MIME_TYPES;
  const allowedExts = isReceipt ? RECEIPT_EXTENSIONS : PAPER_EXTENSIONS;
  const maxSize = isReceipt ? RECEIPT_MAX_BYTES : PAPER_MAX_BYTES;

  return multer({
    storage,
    limits: { fileSize: maxSize },
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      if (!allowedExts.includes(ext) || !allowedMimes.includes(file.mimetype)) {
        return cb(
          new Error(
            isReceipt
              ? 'Invalid receipt file. Allowed formats: PNG, JPG, JPEG, PDF (max 5 MB).'
              : 'Invalid paper file. Allowed formats: PDF, DOC, DOCX (max 10 MB).'
          )
        );
      }
      return cb(null, true);
    },
  }).single('file');
}
