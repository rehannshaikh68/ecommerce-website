// Vercel rejects request bodies over 4.5 MB and images are now stored inside
// MongoDB, so big photos are shrunk in the browser before they are uploaded.
const MAX_SIDE = 1600;
const KEEP_BELOW_BYTES = 400 * 1024;
const HARD_LIMIT_BYTES = 4 * 1024 * 1024;

export async function compressImage(file) {
  if (!file) return null;
  if (!file.type.startsWith('image/')) {
    throw new Error('Choose a JPEG, PNG, WebP, or GIF image.');
  }
  if (file.size > HARD_LIMIT_BYTES) {
    throw new Error('That image is over 4 MB. Use a smaller one.');
  }
  if (file.size <= KEEP_BELOW_BYTES || file.type === 'image/gif' || typeof createImageBitmap !== 'function') {
    return file;
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  if (typeof bitmap.close === 'function') bitmap.close();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.85));
  if (!blob || blob.size >= file.size) return file;

  const name = file.name.replace(/\.[^.]+$/, '') || 'product';
  return new File([blob], `${name}.webp`, { type: 'image/webp' });
}
