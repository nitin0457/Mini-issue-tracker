import Issue from '../models/Issue.js';
import ApiError from '../utils/ApiError.js';

const FIELDS = ['title', 'description', 'priority', 'status'];

// copy only allowed fields, so a client can never set "owner"
const pick = (body) =>
  Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// every query includes the owner, so users can only reach their own issues
const owned = (req) => ({ _id: req.params.id, owner: req.user._id });

export async function listIssues(req, res) {
  const { title, status, priority } = req.query;
  const filter = { owner: req.user._id };
  if (title?.trim()) filter.title = { $regex: escapeRegex(title.trim()), $options: 'i' };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const issues = await Issue.find(filter).sort({ createdAt: -1 });
  res.json({ issues });
}

export async function createIssue(req, res) {
  const issue = await Issue.create({ ...pick(req.body), owner: req.user._id });
  res.status(201).json({ issue });
}

export async function getIssue(req, res) {
  const issue = await Issue.findOne(owned(req));
  if (!issue) throw new ApiError(404, 'Issue not found');
  res.json({ issue });
}

export async function updateIssue(req, res) {
  const updates = pick(req.body);
  if (Object.keys(updates).length === 0) throw new ApiError(400, 'Nothing to update');

  const issue = await Issue.findOneAndUpdate(owned(req), updates, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!issue) throw new ApiError(404, 'Issue not found');
  res.json({ issue });
}

export async function deleteIssue(req, res) {
  const issue = await Issue.findOneAndDelete(owned(req));
  if (!issue) throw new ApiError(404, 'Issue not found');
  res.json({ message: 'Issue deleted' });
}
