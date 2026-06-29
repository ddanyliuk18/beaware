import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/authenticate';

const router = Router();

// Відповідає формам із index.html: #form-signup та #form-signin
router.post('/signup', AuthController.signUp);
router.post('/login', AuthController.signIn);
router.get('/me', authenticate, AuthController.me);

export default router;
