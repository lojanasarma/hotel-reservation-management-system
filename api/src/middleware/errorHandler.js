function errorHandler(error, _request, response, _next) {
  if (error.code === 'LIMIT_FILE_SIZE') {
    return response.status(400).json({ error: { code: 'IMAGE_TOO_LARGE', message: 'Image must be 5 MB or smaller.' } });
  }
  if (error.code === 'LIMIT_UNEXPECTED_FILE') {
    return response.status(400).json({ error: { code: 'UNEXPECTED_FILE', message: 'Upload one image using the image field.' } });
  }
  if (error.message === 'Origin is not allowed by CORS.') {
    return response.status(403).json({ error: { code: 'ORIGIN_NOT_ALLOWED', message: 'This app origin is not allowed.' } });
  }

  if (error.name === 'CastError') {
    return response.status(400).json({ error: { code: 'INVALID_ID', message: 'The supplied ID is invalid.' } });
  }

  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || 'value';
    return response.status(409).json({ error: { code: 'ALREADY_EXISTS', message: `${field} is already in use.` } });
  }

  if (error.name === 'ValidationError') {
    const details = Object.values(error.errors).map((item) => item.message);
    return response.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Please check the submitted details.', details } });
  }

  const status = error.status || 500;
  const message = status >= 500 ? 'An unexpected server error occurred.' : error.message;
  if (status >= 500) console.error(error);
  return response.status(status).json({ error: { code: error.code || 'SERVER_ERROR', message } });
}

module.exports = errorHandler;
