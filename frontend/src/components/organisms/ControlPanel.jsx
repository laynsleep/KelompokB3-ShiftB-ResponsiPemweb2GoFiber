import SectionTitle from '../atoms/SectionTitle.jsx'
import SwitchTypeCard from '../molecules/SwitchTypeCard.jsx'
import SpecList from '../molecules/SpecList.jsx'
import { SWITCHES } from '../../data/switches.js'

export default function ControlPanel({ switchItem, activeId, onSelect }) {
  return (
    <section className="panel" id="spesifikasi">
      <div className="panel__head">
        <span className="panel__head-label">Switch Library</span>
        <span className="atom-badge">03 profile</span>
      </div>

      <div className="panel__body">
        <div className="control-panel__intro" style={{ '--accent-color': switchItem.color }}>
          <h1 className="control-panel__intro-title">
            SWITCH
            <br />
            EXPLORER
          </h1>
          <p className="control-panel__intro-text">
            Memodelkan <strong>{switchItem.name}</strong> secara real-time. Pilih profil untuk
            mengubah warna stem dan karakter switch.
          </p>
        </div>

        <div>
          <SectionTitle index="01">Profil switch</SectionTitle>
          <div className="switch-grid">
            {SWITCHES.map((item) => (
              <SwitchTypeCard
                key={item.id}
                item={item}
                active={activeId === item.id}
                onSelect={onSelect}
              />
            ))}
          </div>
        </div>

        <div>
          <SectionTitle index="02">Spesifikasi</SectionTitle>
          <SpecList item={switchItem} />
        </div>

        <div>
          <SectionTitle index="03">Karakter</SectionTitle>
          <div className="character-card">
            <p className="character-card__text">{switchItem.description}</p>
            <div className="character-card__tags">
              {switchItem.tags.map((tag) => (
                <span className="tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
