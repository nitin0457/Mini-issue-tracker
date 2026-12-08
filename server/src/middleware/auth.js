import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { COOKIE_NAME, verifyToken } from '../utils/token.js';

export async function protect(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) throw new ApiError(401, 'Please log in to continue');

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw new ApiError(401, 'Session expired or invalid. Please log in again');
  }

  const user = await User.findById(payload.sub).select('+tokenVersion');
  if (!user || user.tokenVersion !== payload.ver) {
    throw new ApiError(401, 'Session expired or invalid. Please log in again');
  }

  req.user = user;
  next();
}
