export class HttpError extends Error {
  constructor(statusCode, message, details, options = {}) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.expose = options.expose || statusCode < 500;
  }
}
