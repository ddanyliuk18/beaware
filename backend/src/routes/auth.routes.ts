import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/authenticate';

const router = Router();

router.post('/signup',  AuthController.signUp);
router.post('/login',   AuthController.signIn);
router.post('/logout',  authenticate, AuthController.signOut);
router.get('/me',       authenticate, AuthController.me);

export default router;
