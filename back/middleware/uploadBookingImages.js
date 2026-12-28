const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const HttpError = require('../utils/httpError');
const { detectImageType } = require('../utils/imageSignature');

const UPLOAD_ROOT = process.env.UPLOAD_DIR || path.join(__dirname, '../uploads');
const DIR = path.join(UPLOAD_ROOT, 'bookings');
fs.mkdirSync(DIR, { recursive: true });

const MAX_FILES = 5;
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const MIME_EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
const ALLOWED_EXT = ['.jpg', '.jpeg', '.png', '.webp'];

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, DIR),
  // never trust the original file name: random name + extension chosen from the mime type
  filename: (req, file, cb) => cb(null, `${crypto.randomBytes(16).toString('hex')}${MIME_EXT[file.mimetype] || '.bin'}`),
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_SIZE, files: MAX_FILES, fields: 30, fieldSize: 20 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!MIME_EXT[file.mimetype] || !ALLOWED_EXT.includes(ext)) return cb(new HttpError(400, 'Only JPG, PNG or WEBP images are allowed'));
    cb(null, true);
  },
}).array('images', MAX_FILES);

const removeFiles = (files = []) => files.forEach((f) => fs.unlink(f.path, () => {}));

// multipart parsing + real content check. Errors are converted to clean 400 responses.
function uploadBookingImages(req, res, next) {
  upload(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        const map = { LIMIT_FILE_SIZE: 'Each image must be 5 MB or smaller', LIMIT_FILE_COUNT: `You can upload up to ${MAX_FILES} images`, LIMIT_UNEXPECTED_FILE: `Send images in the "images" field (max ${MAX_FILES})` };
        return next(new HttpError(400, map[err.code] || 'Invalid upload'));
      }
      return next(err);
    }
    const bad = (req.files || []).find((f) => !detectImageType(f.path));
    if (bad) { removeFiles(req.files); return next(new HttpError(400, `"${bad.originalname}" is not a valid image file`)); }
    next();
  });
}

module.exports = { uploadBookingImages, removeFiles, UPLOAD_ROOT, DIR };