const router = require('express').Router();
const { signup, sendSignupCode, login, googleLogin, logout } = require('../Controllers/AuthController');
const { limitAuth } = require('../Middleware/authLimits');
const validate = require('../Middleware/AuthValidation');

router.get('/options', (req, res) => res.json({ googleClientId: process.env.GOOGLE_CLIENT_ID || null }));
router.post('/signup/code', limitAuth('otp', 2, 60), validate('code'), sendSignupCode);
router.post('/signup', limitAuth('signup', 3), validate('signup'), signup);
router.post('/login', limitAuth('login', 5), validate('login'), login);
router.post('/google', limitAuth('google', 3), validate('google'), googleLogin);
router.post('/logout', logout);

module.exports = router;
