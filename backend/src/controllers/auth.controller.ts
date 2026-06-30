import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';

export const AuthController = {
  async signUp(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;
      const result = await AuthService.signUp(email, password);
      res.status(201).json(result);
    } catch (err) { next(err); }
  },
  async signIn(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;
      const result = await AuthService.signIn(email, password);
      res.status(200).json(result);
    } catch (err) { next(err); }
  },
  async signOut(req: Request, res: Response, next: NextFunction) {
    try {
      const token = req.headers.authorization!.slice('Bearer '.length);
      await AuthService.signOut(token);
      res.status(200).json({ message: 'Signed out' });
    } catch (err) { next(err); }
  },
  async me(req: Request, res: Response) {
    res.status(200).json({ user: req.currentUser });
  },
};
