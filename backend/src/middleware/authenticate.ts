import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { ApiError } from '../utils/ApiError';

// Розширюємо тип Request щоб тримати currentUser
declare global {
  namespace Express {
    interface Request {
      currentUser?: import('../types').PublicUser;
    }
  }
}

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Missing Authorization header', 'NO_TOKEN');
    }
    const token = header.slice('Bearer '.length);
    req.currentUser = await AuthService.validateSession(token);
    next();
  } catch (err) {
    next(err);
  }
}
