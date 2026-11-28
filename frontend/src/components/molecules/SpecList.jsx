import SpecItem from '../atoms/SpecItem.jsx'

export default function SpecList({ item }) {
  return (
    <div className="spec-list">
      <SpecItem label="Tipe" value={item.type} />
      <SpecItem label="Actuation force" value={item.force} />
      <SpecItem label="Pre-travel" value={item.actuation} />
      <SpecItem label="Total travel" value={item.travel} />
      <SpecItem label="Profil suara" value={item.sound} />
    </div>
  )
}
