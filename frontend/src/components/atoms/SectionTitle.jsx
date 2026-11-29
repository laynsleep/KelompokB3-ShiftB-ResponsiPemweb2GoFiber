export default function SectionTitle({ title, subtitle, as: Tag = 'h2' }) {
  return (
    <div>
      <Tag className="section-title">{title}</Tag>
      {subtitle && <p className="section-subtitle">{subtitle}</p>}
    </div>
  );
}
