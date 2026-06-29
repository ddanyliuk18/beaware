import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { ApiError } from '../utils/ApiError';

// Захищає роути, які потребують залогіненого юзера (наприклад /me,
// а пізніше — workspace create/join). Очікує заголовок:
// Authorization: Bearer <token>
export function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Missing or malformed Authorization header', 'NO_TOKEN');
    }

    const token = header.slice('Bearer '.length);
    const payload = AuthService.verifyToken(token);

    (req as any).userId = payload.userId;
    next();
  } catch (err) {
    next(err);
  }
}
