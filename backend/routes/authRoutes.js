const express = require('express');
const router = express.Router();
const { registerUser, loginUser, getUserProfile, getAllNgos } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', protect(['hospital', 'ngo', 'admin']), getUserProfile);
router.get('/ngos', getAllNgos);

module.exports = router;
