import { Router } from 'express';
import * as issues from '../controllers/issueController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idRule, createRules, updateRules, listRules } from '../validators/issue.js';

const router = Router();

router.use(protect); // every issue route requires a valid JWT

router.route('/')
  .get(listRules, validate, issues.listIssues)
  .post(createRules, validate, issues.createIssue);

router.route('/:id')
  .get(idRule, validate, issues.getIssue)
  .patch(updateRules, validate, issues.updateIssue)
  .delete(idRule, validate, issues.deleteIssue);

export default router;
