const router = require('express').Router();
const { body } = require('express-validator');
const path = require('path');
const multer = require('multer');
const { register, login, refresh, logout, getMe, updatePreferences, updateProfile, changePassword, getSessions, resetPassword } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../../client/public/avatars'),
  filename: (req, file, cb) => cb(null, `avatar_${req.user?.id || Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_, file, cb) => cb(null, file.mimetype.startsWith('image/')),
});

router.post(
  '/register',
  [
    body('email').isEmail().toLowerCase(),
    body('password').isLength({ min: 6 }),
    body('username').trim().notEmpty(),
  ],
  validate,
  register
);

router.post(
  '/login',
  [body('email').isEmail().toLowerCase(), body('password').notEmpty()],
  validate,
  login
);

router.post('/refresh', refresh);
router.post('/logout', logout);

router.post(
  '/reset-password',
  [body('email').isEmail().toLowerCase(), body('newPassword').isLength({ min: 6 })],
  validate,
  resetPassword
);

router.get('/me', authenticate, getMe);
router.get('/sessions', authenticate, getSessions);

router.patch(
  '/profile',
  authenticate,
  [body('username').optional().trim().notEmpty(), body('phone').optional().isMobilePhone()],
  validate,
  updateProfile
);

router.patch(
  '/change-password',
  authenticate,
  [body('currentPassword').notEmpty(), body('newPassword').isLength({ min: 6 })],
  validate,
  changePassword
);

router.patch(
  '/preferences',
  authenticate,
  [body('genres').isArray({ min: 1 })],
  validate,
  updatePreferences
);

router.post('/avatar', authenticate, upload.single('avatar'), (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const avatarUrl = `/avatars/${req.file.filename}`;
    const updated = require('../models/User').updateProfile(req.user.id, { avatar_url: avatarUrl });
    res.json(updated);
  } catch (err) { next(err); }
});

module.exports = router;
