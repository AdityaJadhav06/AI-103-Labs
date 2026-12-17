import { Router } from 'express';
import { cardsController } from './cards.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';
import { auditLogger } from '../../middleware/audit.middleware.js';

const router = Router();

router.get('/', authenticate, cardsController.getAll);
router.get('/my-cards', authenticate, cardsController.getMyCards);
router.get('/:id', authenticate, cardsController.getById);

router.post(
  '/issue',
  authenticate,
  auditLogger('Cards', 'ISSUE_CARD'),
  cardsController.issue
);

router.patch(
  '/:id/freeze',
  authenticate,
  auditLogger('Cards', 'FREEZE_CARD'),
  cardsController.freezeCard
);

router.patch(
  '/:id/unfreeze',
  authenticate,
  auditLogger('Cards', 'UNFREEZE_CARD'),
  cardsController.unfreezeCard
);

router.put(
  '/:id/status',
  authenticate,
  auditLogger('Cards', 'UPDATE_CARD_STATUS'),
  cardsController.updateStatus
);

router.put(
  '/:id/limits',
  authenticate,
  auditLogger('Cards', 'UPDATE_CARD_LIMITS'),
  cardsController.updateLimits
);

router.patch(
  '/:id/limits',
  authenticate,
  auditLogger('Cards', 'UPDATE_CARD_LIMITS'),
  cardsController.updateLimits
);

export default router;
