import { Readable } from 'stream';
import mongoose from 'mongoose';
import { getBucket } from '../config/db.js';


export function uploadBuffer(buffer, filename, contentType) {
  return new Promise((resolve, reject) => {
    const up = getBucket().openUploadStream(filename, { contentType, metadata: { contentType } });
    Readable.from(buffer).pipe(up).on('error', reject).on('finish', () => resolve(up.id));
  });
}


export async function deleteFile(id) {
  if (!id) return;
  try {
    await getBucket().delete(new mongoose.Types.ObjectId(id));
  } catch {
    /* file already gone */
  }
}


export async function findFile(id) {
  const files = await getBucket().find({ _id: new mongoose.Types.ObjectId(id) }).toArray();
  return files[0] || null;
}


const EXT_TYPES = { svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp' };


export function contentTypeOf(file) {
  const ext = (file.filename || '').split('.').pop().toLowerCase();
  return file.contentType || file.metadata?.contentType || EXT_TYPES[ext] || 'application/octet-stream';
}
