export default function Field({ label, error, as: Tag = 'input', children, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <Tag aria-invalid={Boolean(error)} {...props}>{children}</Tag>
      {error && <small className="error">{error}</small>}
    </label>
  );
}
