import { body, param, query } from 'express-validator';
import { PRIORITIES, STATUSES } from '../models/Issue.js';

const textRule = (field, label, max, optional) => {
  const chain = body(field);
  if (optional) chain.optional();
  return chain
    .isString().withMessage(`${label} is required`).bail()
    .trim()
    .notEmpty().withMessage(`${label} is required`).bail()
    .isLength({ max }).withMessage(`${label} must be at most ${max} characters`);
};

const oneOf = (chain, label, values) =>
  chain
    .isString().bail().withMessage(`${label} must be one of: ${values.join(', ')}`)
    .isIn(values).withMessage(`${label} must be one of: ${values.join(', ')}`);

export const idRule = [param('id').isMongoId().withMessage('Invalid issue id')];

export const createRules = [
  textRule('title', 'Title', 120),
  textRule('description', 'Description', 2000),
  oneOf(body('priority').optional(), 'Priority', PRIORITIES),
  oneOf(body('status').optional(), 'Status', STATUSES),
];

export const updateRules = [
  ...idRule,
  textRule('title', 'Title', 120, true),
  textRule('description', 'Description', 2000, true),
  oneOf(body('priority').optional(), 'Priority', PRIORITIES),
  oneOf(body('status').optional(), 'Status', STATUSES),
];

export const listRules = [
  query('title').optional().isString().withMessage('Title search must be text').bail()
    .trim().isLength({ max: 120 }).withMessage('Title search is too long'),
  oneOf(query('status').optional({ values: 'falsy' }), 'Status', STATUSES),
  oneOf(query('priority').optional({ values: 'falsy' }), 'Priority', PRIORITIES),
];
