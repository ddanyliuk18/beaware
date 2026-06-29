import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/ApiError';

// Єдина точка форматування помилок у відповіді — щоб фронт завжди
// отримував однакову структуру { error: { code, message } }.
// Має бути ПІДКЛЮЧЕНИЙ ОСТАННІМ у app.ts, після всіх роутів.
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      error: { code: err.code, message: err.message },
    });
  }

  console.error('Unexpected error:', err);
  return res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' },
  });
}
