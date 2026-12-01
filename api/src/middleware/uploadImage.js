const multer = require('multer');
const HttpError = require('../utils/httpError');

const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter(_request, file, callback) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      return callback(new HttpError(400, 'Upload a JPG, PNG, or WebP image.', 'INVALID_IMAGE_TYPE'));
    }
    return callback(null, true);
  },
}).single('image');

module.exports = uploadImage;
