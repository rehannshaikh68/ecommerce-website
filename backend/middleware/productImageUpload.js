import multer from 'multer';

// Memory storage: the file goes straight into MongoDB, never onto disk.
// 4 MB keeps the request under Vercel's 4.5 MB serverless body limit.
const imageTypes = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif'
};

class UnsupportedImageTypeError extends Error { }

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    if (!imageTypes[file.mimetype]) {
      callback(new UnsupportedImageTypeError('Upload a JPEG, PNG, WebP, or GIF image.'));
      return;
    }
    callback(null, true);
  }
});

export function uploadProductImage(req, res, next) {
  upload.single('imageFile')(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      res.status(error.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({
        message: error.code === 'LIMIT_FILE_SIZE' ? 'That image is larger than 4 MB. Use a smaller one.' : error.message
      });
      return;
    }
    if (error instanceof UnsupportedImageTypeError) {
      res.status(400).json({ message: error.message });
      return;
    }
    if (error) return next(error);
    next();
  });
}
