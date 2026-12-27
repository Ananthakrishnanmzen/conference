import express from 'express';
import path from 'path';
import fs from 'fs';
import { handleUpload } from '@vercel/blob/client';
import { requireAuth } from '../middleware/auth.js';
import {
  createUploadMiddleware,
  LOCAL_UPLOAD_DIR,
  PAPER_MIME_TYPES,
  PAPER_MAX_BYTES,
  RECEIPT_MIME_TYPES,
  RECEIPT_MAX_BYTES,
} from '../middleware/upload.js';

const router = express.Router();

// Check storage mode (Vercel Blob vs local disk fallback)
router.get('/mode', (_req, res) => {
  const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  res.json({ mode: useBlob ? 'blob' : 'local' });
});

// Vercel Blob direct client upload token endpoint
router.post('/blob-token', requireAuth, async (req, res) => {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return res.status(400).json({
      error: 'BLOB_READ_WRITE_TOKEN is not configured; use /api/uploads/local.',
    });
  }

  try {
    const jsonResponse = await handleUpload({
      body: req.body,
      request: req,
      onBeforeGenerateToken: async (_pathname, clientPayload) => {
        let kind = 'paper';
        try {
          const parsed = clientPayload ? JSON.parse(clientPayload) : {};
          if (parsed.kind === 'receipt') kind = 'receipt';
        } catch {
          kind = 'paper';
        }

        const isReceipt = kind === 'receipt';
        return {
          allowedContentTypes: isReceipt ? RECEIPT_MIME_TYPES : PAPER_MIME_TYPES,
          maximumSizeInBytes: isReceipt ? RECEIPT_MAX_BYTES : PAPER_MAX_BYTES,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ userId: req.user.id, kind }),
        };
      },
      onUploadCompleted: async () => {
        // Metadata is persisted via /api/submissions/* or /api/payments/submit
      },
    });

    return res.json(jsonResponse);
  } catch (err) {
    console.error('Vercel Blob token error:', err);
    return res.status(400).json({ error: err.message || 'Failed to generate upload token.' });
  }
});

// Local disk fallback upload via multer
router.post('/local', requireAuth, (req, res) => {
  const kind = req.query.kind === 'receipt' ? 'receipt' : 'paper';
  const uploadSingle = createUploadMiddleware(kind);

  uploadSingle(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'File upload failed.' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded.' });
    }

    return res.json({
      url: `/api/uploads/file/${encodeURIComponent(req.file.filename)}`,
      filename: req.file.originalname,
      storedFilename: req.file.filename,
    });
  });
});

// Serve locally uploaded files securely (preventing path traversal)
router.get('/file/:filename', (req, res) => {
  const safeName = path.basename(req.params.filename);
  const fullPath = path.resolve(LOCAL_UPLOAD_DIR, safeName);

  if (!fullPath.startsWith(LOCAL_UPLOAD_DIR + path.sep)) {
    return res.status(403).json({ error: 'Forbidden path.' });
  }

  if (!fs.existsSync(fullPath)) {
    return res.status(404).json({ error: 'File not found.' });
  }

  return res.sendFile(fullPath);
});

export default router;
