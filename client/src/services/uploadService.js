import { upload } from '@vercel/blob/client';
import api from './api';

let cachedMode = null;

async function getUploadMode() {
  if (cachedMode) return cachedMode;
  try {
    const { data } = await api.get('/uploads/mode');
    cachedMode = data.mode === 'blob' ? 'blob' : 'local';
  } catch {
    cachedMode = 'local';
  }
  return cachedMode;
}

/**
 * Uploads a paper (.pdf, .doc, .docx up to 10 MB) or receipt (.png, .jpg, .jpeg, .pdf up to 5 MB).
 * Automatically uses Vercel Blob direct client upload in production when BLOB_READ_WRITE_TOKEN is set,
 * or falls back to local /api/uploads/local multer storage in local development.
 */
export async function uploadConferenceFile(file, kind = 'paper') {
  const mode = await getUploadMode();

  if (mode === 'blob') {
    const blob = await upload(file.name, file, {
      access: 'public',
      handleUploadUrl: '/api/uploads/blob-token',
      clientPayload: JSON.stringify({ kind }),
    });
    return {
      url: blob.url,
      filename: file.name,
    };
  }

  const formData = new FormData();
  formData.append('file', file);

  const { data } = await api.post(`/uploads/local?kind=${kind}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return {
    url: data.url,
    filename: data.filename,
  };
}
