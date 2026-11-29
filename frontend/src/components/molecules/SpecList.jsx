import SpecItem from '../atoms/SpecItem';

export default function SpecList({ items }) {
  return (
    <div>
      {items.map((item) => (
        <SpecItem key={item.label} label={item.label} value={item.value} />
      ))}
    </div>
  );
}
