export class CustomError extends Error {
  constructor(public statusCode = 500, message) {
    super(message);
    this.statusCode = statusCode;
  }
}
