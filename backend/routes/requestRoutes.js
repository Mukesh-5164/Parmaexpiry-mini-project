const express = require('express');
const router = express.Router();
const { createRequest, getNgoRequests, getAdminStats } = require('../controllers/requestController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect(['ngo']), createRequest);
router.get('/ngo', protect(['ngo']), getNgoRequests);
router.get('/stats', protect(['admin']), getAdminStats);

module.exports = router;
