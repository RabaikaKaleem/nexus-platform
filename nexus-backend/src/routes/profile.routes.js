const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const c = require('../controllers/profile.controller');

router.get('/me', requireAuth, c.getMyProfile);
router.put('/me', requireAuth, c.updateMyProfile);
router.get('/search', requireAuth, c.search);
router.get('/by-user/:userId', requireAuth, c.getByUser);

module.exports = router;
