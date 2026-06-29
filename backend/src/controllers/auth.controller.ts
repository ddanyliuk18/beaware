import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { SignUpRequestBody, SignInRequestBody } from '../types/auth.types';

// Контролери лишаються "тонкими": приймають req, дістають дані,
// делегують бізнес-логіку сервісу, форматують відповідь.
// Усю валідацію/хешування/токени тримаємо в AuthService.
export const AuthController = {
  async signUp(req: Request<{}, {}, SignUpRequestBody>, res: Response, next: NextFunction) {
    try {
      const { fullName, email, password } = req.body;
      const result = await AuthService.signUp(fullName, email, password);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },

  async signIn(req: Request<{}, {}, SignInRequestBody>, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;
      const result = await AuthService.signIn(email, password);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  },

  // Корисно мати для перевірки, чи токен ще валідний (фронт може дзвонити
  // при завантаженні застосунку, щоб тримати юзера залогіненим)
  async me(req: Request, res: Response, next: NextFunction) {
    try {
      // userId сюди прийде з middleware authenticate (req.userId)
      const userId = (req as any).userId as string;
      const user = AuthService.getUserById(userId);
      if (!user) {
        return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'User not found' } });
      }
      res.status(200).json({ user });
    } catch (err) {
      next(err);
    }
  },
};
