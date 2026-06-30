// Кастомна помилка з HTTP-статусом і кодом — щоб контролери могли
// кидати її, а errorHandler middleware перетворював на однаковий JSON формат.
export class ApiError extends Error {
  public statusCode: number;
  public code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    Object.setPrototypeOf(this, ApiError.prototype);
  }

  static badRequest(message: string, code = 'BAD_REQUEST') {
    return new ApiError(400, code, message);
  }

  static unauthorized(message: string, code = 'UNAUTHORIZED') {
    return new ApiError(401, code, message);
  }

  static conflict(message: string, code = 'CONFLICT') {
    return new ApiError(409, code, message);
  }

  static notFound(message: string, code = 'NOT_FOUND') {
    return new ApiError(404, code, message);
  }
}
