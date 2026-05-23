const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const { upload } = require('../utils/storage');
const c = require('../controllers/document.controller');

router.use(requireAuth);

/**
 * @openapi
 * /api/documents:
 *   post:
 *     tags: [Documents]
 *     summary: Upload a document
 *     consumes: [multipart/form-data]
 */
router.post('/', upload.single('file'), c.upload);
router.get('/', c.list);
router.get('/:id', c.getOne);
router.post('/:id/request-signature', c.requestSignature);
router.post('/:id/sign', c.sign);
router.post('/:id/archive', c.archive);

module.exports = router;
