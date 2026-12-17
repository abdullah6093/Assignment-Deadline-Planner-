import { Router } from 'express';
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  toggleSubtask,
  deleteTask,
  getAnalytics,
  getAdminOverview,
  reseedEndpoint,
} from '../controllers/taskController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/analytics', getAnalytics);
router.get('/admin/overview', requireRole('admin'), getAdminOverview);
router.post('/seed', requireRole('admin'), reseedEndpoint);

router.get('/', getTasks);
router.post('/', createTask);
router.get('/:id', getTaskById);
router.put('/:id', updateTask);
router.patch('/:id/subtasks/:subId', toggleSubtask);
router.delete('/:id', deleteTask);

export default router;
