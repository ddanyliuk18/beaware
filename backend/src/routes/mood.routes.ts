import { Router } from 'express';
import { MoodController } from '../controllers/mood.controller';
import { authenticate } from '../middleware/authenticate';

const router = Router();

router.use(authenticate);

// Залогувати настрій (відповідає 4-крокому фоннелу з log-mood.js)
router.post('/',                                  MoodController.log);
// Власні логи в конкретному workspace
router.get('/my/:workspaceId',                    MoodController.getMyLogs);
// Всі логи workspace (тільки для owner/admin)
router.get('/workspace/:workspaceId',             MoodController.getWorkspaceLogs);

export default router;
