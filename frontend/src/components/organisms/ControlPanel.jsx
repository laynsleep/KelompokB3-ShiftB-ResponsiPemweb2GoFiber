import { useState } from 'react';
import SectionTitle from '../atoms/SectionTitle';
import PartRow from '../molecules/PartRow';
import {
  BOTTOM_HOUSING_OPTIONS,
  LED_OPTIONS,
  LUBE_OPTIONS,
  SPRING_OPTIONS,
  STEM_COLOR_OPTIONS,
  STEM_TYPE_OPTIONS,
  TOP_HOUSING_OPTIONS,
} from '../../data/switches';

const TABS = [
  { id: 'housing', label: 'Housing' },
  { id: 'stem', label: 'Stem' },
  { id: 'spring', label: 'Spring' },
  { id: 'led', label: 'LED/Lube' },
];

export default function ControlPanel({
  topHousing,
  onSelectTopHousing,
  bottomHousing,
  onSelectBottomHousing,
  stemType,
  onSelectStemType,
  stemColor,
  onSelectStemColor,
  spring,
  onSelectSpring,
  led,
  onSelectLed,
  lube,
  onSelectLube,
}) {
  const [activeTab, setActiveTab] = useState('housing');

  return (
    <aside className="panel-column" aria-label="Panel Konfigurasi Komponen">
      <SectionTitle
        title="Rakit Komponen"
        subtitle="Pilih material housing, stem, spring, dan LED."
      />

      <div className="tabs-bar" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={activeTab === t.id}
            onClick={() => setActiveTab(t.id)}
            className={`tab-btn ${activeTab === t.id ? 'is-active' : ''}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'housing' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div className="font-mono" style={{ fontSize: 11, marginBottom: 8, color: 'var(--color-outline)' }}>
              TOP HOUSING
            </div>
            <div className="part-grid">
              {TOP_HOUSING_OPTIONS.map((opt) => (
                <PartRow
                  key={opt.id}
                  name={opt.name}
                  meta={opt.meta}
                  color={opt.color}
                  selected={topHousing.id === opt.id}
                  onClick={() => onSelectTopHousing(opt)}
                />
              ))}
            </div>
          </div>
          <div>
            <div className="font-mono" style={{ fontSize: 11, marginBottom: 8, color: 'var(--color-outline)' }}>
              BOTTOM HOUSING
            </div>
            <div className="part-grid">
              {BOTTOM_HOUSING_OPTIONS.map((opt) => (
                <PartRow
                  key={opt.id}
                  name={opt.name}
                  meta={opt.meta}
                  color={opt.color}
                  selected={bottomHousing.id === opt.id}
                  onClick={() => onSelectBottomHousing(opt)}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'stem' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div className="font-mono" style={{ fontSize: 11, marginBottom: 8, color: 'var(--color-outline)' }}>
              TIPE STEM
            </div>
            <div className="part-grid">
              {STEM_TYPE_OPTIONS.map((opt) => (
                <PartRow
                  key={opt.id}
                  name={opt.name}
                  meta={opt.meta}
                  selected={stemType.id === opt.id}
                  onClick={() => onSelectStemType(opt)}
                />
              ))}
            </div>
          </div>
          <div>
            <div className="font-mono" style={{ fontSize: 11, marginBottom: 8, color: 'var(--color-outline)' }}>
              WARNA STEM
            </div>
            <div className="part-grid">
              {STEM_COLOR_OPTIONS.map((opt) => (
                <PartRow
                  key={opt.id}
                  name={opt.name}
                  color={opt.color}
                  selected={stemColor.id === opt.id}
                  onClick={() => onSelectStemColor(opt)}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'spring' && (
        <div>
          <div className="font-mono" style={{ fontSize: 11, marginBottom: 8, color: 'var(--color-outline)' }}>
            BERAT SPRING (GF)
          </div>
          <div className="part-grid">
            {SPRING_OPTIONS.map((opt) => (
              <PartRow
                key={opt.id}
                name={opt.name}
                meta={opt.meta}
                color={opt.color}
                selected={spring.id === opt.id}
                onClick={() => onSelectSpring(opt)}
              />
            ))}
          </div>
        </div>
      )}

      {activeTab === 'led' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div className="font-mono" style={{ fontSize: 11, marginBottom: 8, color: 'var(--color-outline)' }}>
              WARNA SMD LED
            </div>
            <div className="part-grid">
              {LED_OPTIONS.map((opt) => (
                <PartRow
                  key={opt.id}
                  name={opt.name}
                  meta={opt.meta}
                  color={opt.color}
                  selected={led.id === opt.id}
                  onClick={() => onSelectLed(opt)}
                />
              ))}
            </div>
          </div>
          <div>
            <div className="font-mono" style={{ fontSize: 11, marginBottom: 8, color: 'var(--color-outline)' }}>
              PELUMASAN (LUBE)
            </div>
            <div className="part-grid">
              {LUBE_OPTIONS.map((opt) => (
                <PartRow
                  key={opt.id}
                  name={opt.name}
                  meta={opt.meta}
                  selected={lube.id === opt.id}
                  onClick={() => onSelectLube(opt)}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
