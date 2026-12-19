// An Error that carries an HTTP status code. Throw it anywhere in a route and
// the central error handler turns it into a clean JSON response.
export default class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}
