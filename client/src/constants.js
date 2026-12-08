export const PRIORITIES = ['low', 'medium', 'high'];
export const STATUSES = ['open', 'in-progress', 'closed'];

const LABELS = {
  low: 'Low', medium: 'Medium', high: 'High',
  open: 'Open', 'in-progress': 'In progress', closed: 'Closed',
};
export const label = (value) => LABELS[value] ?? value;
