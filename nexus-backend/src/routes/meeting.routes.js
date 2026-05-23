const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const c = require('../controllers/meeting.controller');

router.use(requireAuth);

/**
 * @openapi
 * /api/meetings:
 *   post:
 *     tags: [Meetings]
 *     summary: Create a meeting (rejects on conflicts)
 *   get:
 *     tags: [Meetings]
 *     summary: List my meetings
 */
router.post(
  '/',
  body('title').isString().isLength({ min: 1, max: 200 }),
  body('startsAt').isISO8601(),
  body('endsAt').isISO8601(),
  body('attendees').optional().isArray(),
  validate,
  c.create
);

router.get('/', c.listMine);
router.get('/:id', c.getOne);
router.post('/:id/respond', body('decision').isIn(['accepted', 'rejected']), validate, c.respond);
router.post('/:id/cancel', c.cancel);

module.exports = router;
