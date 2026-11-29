import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import SwitchModel from '../../three/SwitchModel';
import Toggle from '../atoms/Toggle';
import Button from '../atoms/Button';
import Badge from '../atoms/Badge';

const PART_NAMES = {
  top: 'Top Housing',
  stem: 'MX Cross Stem',
  spring: 'Helical Spring',
  leaf: 'Contact Leaf',
  led: 'SMD LED',
  bottom: 'Bottom Housing',
  keycap: 'Keycap Preview',
};

export default function SwitchStage({
  topHousing,
  bottomHousing,
  stemColor,
  spring,
  led,
  exploded,
  onToggleExploded,
  autoRotate,
  onToggleAutoRotate,
  showKeycap,
  onToggleKeycap,
  isPressing,
  onPressStart,
  onPressEnd,
  selectedPart,
  onSelectPart,
}) {
  return (
    <section className="stage-card" aria-label="Stage 3D Switch">
      <div className="stage-toolbar">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Toggle active={exploded} onClick={onToggleExploded}>
            {exploded ? 'Exploded View: Aktif' : 'Exploded View'}
          </Toggle>
          <Toggle active={autoRotate} onClick={onToggleAutoRotate}>
            Auto-Rotate
          </Toggle>
          <Toggle active={showKeycap} onClick={onToggleKeycap}>
            Keycap
          </Toggle>
        </div>
        <Badge variant={selectedPart ? 'crimson' : 'default'}>
          {selectedPart ? `Dipilih: ${PART_NAMES[selectedPart] || selectedPart}` : 'Drag untuk putar · Klik part'}
        </Badge>
      </div>

      <div className="stage-canvas-wrap">
        <Canvas shadows camera={{ position: [0, 1.5, 6.8], fov: 38 }}>
          <ambientLight intensity={0.75} />
          <directionalLight position={[5, 8, 6]} intensity={0.95} castShadow />
          <directionalLight position={[-5, -3, -4]} intensity={0.4} color="#FAF7F2" />
          <gridHelper args={[10, 16, '#830000', '#D6CEC0']} position={[0, -1.75, 0]} />
          <SwitchModel
            topHousing={topHousing}
            bottomHousing={bottomHousing}
            stemColor={stemColor}
            spring={spring}
            led={led}
            exploded={exploded}
            isPressing={isPressing}
            autoRotate={autoRotate}
            showKeycap={showKeycap}
            selectedPart={selectedPart}
            onSelectPart={onSelectPart}
          />
          <OrbitControls enablePan={false} minDistance={4} maxDistance={11} />
        </Canvas>
      </div>

      <div className="stage-hud-bottom">
        <span className="font-mono" style={{ fontSize: 12, color: 'var(--color-on-surface-variant)' }}>
          Tahan tombol untuk menekan stem &amp; pegas 3D beserta simulasi suara
        </span>
        <Button
          variant="primary"
          onPointerDown={onPressStart}
          onPointerUp={onPressEnd}
          onPointerLeave={onPressEnd}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') onPressStart();
          }}
          onKeyUp={onPressEnd}
        >
          {isPressing ? 'Menekan Switch...' : 'Simulasi Tekan & Suara'}
        </Button>
      </div>
    </section>
  );
}
