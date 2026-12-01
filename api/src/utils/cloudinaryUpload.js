const { cloudinary, configured } = require('../config/cloudinary');
const HttpError = require('./httpError');

module.exports = (buffer) => new Promise((resolve, reject) => {
  if (!configured) {
    return reject(new HttpError(503, 'Image uploads are not configured on this server.', 'UPLOADS_UNAVAILABLE'));
  }

  const stream = cloudinary.uploader.upload_stream(
    { folder: 'hotel-reservation/rooms', resource_type: 'image' },
    (error, result) => {
      if (error) return reject(new HttpError(502, 'The image service could not save this image.', 'IMAGE_UPLOAD_FAILED'));
      return resolve(result.secure_url);
    }
  );
  stream.end(buffer);
});
