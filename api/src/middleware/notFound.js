const HttpError = require('../utils/httpError');

module.exports = (request, _response, next) => {
  next(new HttpError(404, `No route for ${request.method} ${request.path}`, 'NOT_FOUND'));
};
