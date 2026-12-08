import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { COOKIE_NAME, cookieOptions, setAuthCookie, verifyToken } from '../utils/token.js';

export async function register(req, res) {
  const { name, email, password } = req.body;
  if (await User.exists({ email })) {
    const message = 'An account with this email already exists';
    throw new ApiError(409, message, { email: message });
  }
  const user = await User.create({ name, email, password });
  setAuthCookie(res, user);
  res.status(201).json({ user: user.toPublic() });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password +tokenVersion');
  // same message for both cases so attackers cannot discover which emails exist
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  setAuthCookie(res, user);
  res.json({ user: user.toPublic() });
}

export async function logout(req, res) {
  const token = req.cookies?.[COOKIE_NAME];
  if (token) {
    let payload;
    try {
      payload = verifyToken(token);
    } catch {
      // expired or tampered token: there is nothing to revoke
    }
    if (payload) {
      await User.updateOne({ _id: payload.sub, tokenVersion: payload.ver }, { $inc: { tokenVersion: 1 } });
    }
  }
  res.clearCookie(COOKIE_NAME, cookieOptions);
  res.json({ message: 'Logged out' });
}

export function me(req, res) {
  res.json({ user: req.user.toPublic() });
}
