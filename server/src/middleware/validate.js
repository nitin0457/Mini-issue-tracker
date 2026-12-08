import { validationResult } from 'express-validator';
import ApiError from '../utils/ApiError.js';

export function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = {};
  for (const { path, msg } of result.array({ onlyFirstError: true })) errors[path] = msg;
  throw new ApiError(400, 'Validation failed', errors);
}
