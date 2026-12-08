import { body } from 'express-validator';

const text = (field, label) =>
  body(field)
    .exists({ values: 'falsy' }).withMessage(`${label} is required`).bail()
    .isString().withMessage(`${label} must be text`).bail();

const email = () =>
  text('email', 'Email').trim().isEmail().withMessage('Enter a valid email address').toLowerCase();

export const registerRules = [
  text('name', 'Name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  email(),
  text('password', 'Password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters').bail()
    // bcrypt ignores everything after 72 bytes
    .custom((v) => Buffer.byteLength(v) <= 72).withMessage('Password is too long (max 72 bytes)').bail()
    .matches(/[A-Za-z]/).withMessage('Password must contain a letter').bail()
    .matches(/\d/).withMessage('Password must contain a number'),
];

export const loginRules = [email(), text('password', 'Password')];
