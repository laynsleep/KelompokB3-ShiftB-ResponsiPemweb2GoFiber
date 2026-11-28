import Button from '../atoms/Button.jsx'
import SectionTitle from '../atoms/SectionTitle.jsx'
import Toggle from '../atoms/Toggle.jsx'
import PartRow from '../molecules/PartRow.jsx'
import { PARTS } from '../../data/switches.js'

export default function InspectorPanel({
  selectedPart,
  onSelectPart,
  exploded,
  onExplodedChange,
  autoRotate,
  onAutoRotateChange,
  showKeycap,
  onShowKeycapChange,
  pressed,
  onPressStart,
  onPressEnd,
  onReset,
}) {
  const detail = PARTS.find((part) => part.id === selectedPart)

  return (
    <section className="panel" id="komponen">
      <div className="panel__head">
        <span className="panel__head-label">Inspector</span>
        <span className="atom-badge">{detail ? detail.code : 'idle'}</span>
      </div>

      <div className="panel__body">
        <div>
          <SectionTitle index="01">Daftar komponen</SectionTitle>
          <div className="part-list">
            {PARTS.map((part, index) => (
              <PartRow
                key={part.id}
                part={part}
                index={index}
                active={selectedPart === part.id}
                onSelect={onSelectPart}
              />
            ))}
          </div>
        </div>

        <div>
          <SectionTitle index="02">Detail</SectionTitle>
          <div className="detail-card">
            {detail ? (
              <>
                <span className="detail-card__code">{detail.code}</span>
                <h3 className="detail-card__name">{detail.name}</h3>
                <p className="detail-card__desc">{detail.description}</p>
              </>
            ) : (
              <>
                <span className="detail-card__code">NO SELECTION</span>
                <h3 className="detail-card__name">Pilih komponen</h3>
                <p className="detail-card__desc">
                  Klik bagian pada model 3D atau pilih dari daftar untuk menyorot komponen.
                </p>
              </>
            )}
          </div>
        </div>

        <div>
          <SectionTitle index="03">Kontrol tampilan</SectionTitle>
          <div className="control-row">
            <div>
              <span className="control-row__label">Exploded view</span>
              <span className="control-row__hint">Pisahkan komponen</span>
            </div>
            <Toggle
              label=""
              checked={exploded}
              onChange={onExplodedChange}
              hint="Pisahkan komponen secara vertikal"
            />
          </div>
          <div className="control-row">
            <div>
              <span className="control-row__label">Auto rotate</span>
              <span className="control-row__hint">Putar model otomatis</span>
            </div>
            <Toggle
              label=""
              checked={autoRotate}
              onChange={onAutoRotateChange}
              hint="Putar kamera secara otomatis"
            />
          </div>
          <div className="control-row">
            <div>
              <span className="control-row__label">Tampilkan keycap</span>
              <span className="control-row__hint">Ghost keycap transparan</span>
            </div>
            <Toggle
              label=""
              checked={showKeycap}
              onChange={onShowKeycapChange}
              hint="Tampilkan keycap transparan di atas stem"
            />
          </div>
        </div>

        <div>
          <SectionTitle index="04">Simulasi</SectionTitle>
          <Button
            variant={pressed ? 'accent' : 'outline'}
            size="lg"
            className={`press-button ${pressed ? 'is-pressed' : ''}`}
            onPointerDown={onPressStart}
            onPointerUp={onPressEnd}
            onPointerLeave={onPressEnd}
            onPointerCancel={onPressEnd}
            onKeyDown={(event) => {
              if (event.key === ' ' || event.key === 'Enter') onPressStart()
            }}
            onKeyUp={(event) => {
              if (event.key === ' ' || event.key === 'Enter') onPressEnd()
            }}
          >
            {pressed ? '▼ Switch ditekan' : '▲ Tekan switch'}
          </Button>
          <div style={{ height: 8 }} />
          <Button variant="ghost" size="sm" onClick={onReset}>
            ⟲ Reset tampilan
          </Button>
        </div>

        <div>
          <SectionTitle index="05">Shortcut</SectionTitle>
          <div className="legend">
            <div className="legend__item">
              <span className="legend__key">DRAG</span>
              Memutar model
            </div>
            <div className="legend__item">
              <span className="legend__key">SCROLL</span>
              Mendekati / menjauhi
            </div>
            <div className="legend__item">
              <span className="legend__key">CLICK</span>
              Memilih komponen
            </div>
          </div>
          <p className="panel__note" style={{ marginTop: 10 }}>
            Prototype ini sepenuhnya prosedural — tidak memakai file model 3D eksternal.
          </p>
        </div>
      </div>
    </section>
  )
}
