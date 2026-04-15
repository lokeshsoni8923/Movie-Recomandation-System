const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/User');
const NotificationModel = require('../models/Notification');

const signAccessToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, is_admin: user.is_admin },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
  );

const signRefreshToken = (user) =>
  jwt.sign(
    { id: user.id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: '30d' }
  );

const setRefreshCookie = (res, token) =>
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  });

const register = async (req, res, next) => {
  try {
    const { email, password, username, preferredGenres } = req.body;

    const existing = UserModel.findByEmail(email);
    if (existing) return res.status(409).json({ error: 'Email already registered' });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = UserModel.create({ email, passwordHash, username, preferredGenres });
    if (!user) return res.status(500).json({ error: 'Failed to create user' });

    UserModel.createSession(user.id, req.ip, req.headers['user-agent']);
    setRefreshCookie(res, signRefreshToken(user));
    NotificationModel.create(user.id, 'welcome', 'Welcome to CineAI! 🎬', `Hey ${username}, your account is ready. Start exploring movies and web series!`);
    res.status(201).json({ token: signAccessToken(user), user });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = UserModel.findByEmail(email);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const { password_hash, ...safeUser } = user;
    UserModel.createSession(safeUser.id, req.ip, req.headers['user-agent']);
    setRefreshCookie(res, signRefreshToken(safeUser));
    res.json({ token: signAccessToken(safeUser), user: safeUser });
  } catch (err) {
    next(err);
  }
};

const refresh = (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) return res.status(401).json({ error: 'No refresh token' });

    const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = UserModel.findById(payload.id);
    if (!user) return res.status(401).json({ error: 'User not found' });

    setRefreshCookie(res, signRefreshToken(user));
    res.json({ token: signAccessToken(user) });
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired refresh token' });
  }
};

const logout = (req, res) => {
  try {
    const token = req.cookies?.refreshToken;
    if (token) {
      const payload = require('jsonwebtoken').verify(token, process.env.JWT_REFRESH_SECRET);
      UserModel.deleteUserSessions(payload.id);
    }
  } catch { /* ignore invalid token */ }
  res.clearCookie('refreshToken', { httpOnly: true, sameSite: 'lax' });
  res.json({ message: 'Logged out' });
};

const getMe = (req, res, next) => {
  try {
    const user = UserModel.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    next(err);
  }
};

const updatePreferences = (req, res, next) => {
  try {
    const { genres } = req.body;
    const result = UserModel.updateGenres(req.user.id, genres);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

const updateProfile = (req, res, next) => {
  try {
    const { username, phone, avatar_color } = req.body;
    const updated = UserModel.updateProfile(req.user.id, { username, phone, avatar_color });
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = UserModel.findById(req.user.id);
    const fullUser = UserModel.findByEmail(user.email);
    const valid = await bcrypt.compare(currentPassword, fullUser.password_hash);
    if (!valid) return res.status(400).json({ error: 'Current password is incorrect' });
    const passwordHash = await bcrypt.hash(newPassword, 12);
    UserModel.updatePassword(user.email, passwordHash);
    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    next(err);
  }
};

const getSessions = (req, res, next) => {
  try {
    const sessions = UserModel.getSessions(req.user.id);
    res.json(sessions);
  } catch (err) {
    next(err);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { email, newPassword } = req.body;
    const user = UserModel.findByEmail(email);
    if (!user) return res.status(404).json({ error: 'No account found with that email' });
    const passwordHash = await bcrypt.hash(newPassword, 12);
    UserModel.updatePassword(email, passwordHash);
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, refresh, logout, getMe, updatePreferences, updateProfile, changePassword, getSessions, resetPassword };
