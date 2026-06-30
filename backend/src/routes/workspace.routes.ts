import { Router } from 'express';
import { WorkspaceController } from '../controllers/workspace.controller';
import { authenticate } from '../middleware/authenticate';

const router = Router();

// Всі workspace-роути потребують авторизації
router.use(authenticate);

router.post('/',         WorkspaceController.create);   // Створити workspace
router.post('/join',     WorkspaceController.join);     // Приєднатись за invite_code
router.get('/',          WorkspaceController.list);     // Список моїх workspace
router.get('/:id',       WorkspaceController.getOne);  // Деталі конкретного workspace

export default router;
