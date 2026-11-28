import { Suspense, useEffect, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import {
  ContactShadows,
  Environment,
  Grid,
  Lightformer,
  OrbitControls,
} from '@react-three/drei'
import SwitchModel from '../../three/SwitchModel.jsx'

export default function SwitchStage({
  switchItem,
  pressed,
  exploded,
  autoRotate,
  showKeycap,
  selectedPart,
  onSelectPart,
  onPressPulse,
  resetToken,
}) {
  const controls = useRef(null)

  useEffect(() => {
    if (resetToken > 0) controls.current?.reset()
  }, [resetToken])

  return (
    <section className="stage" style={{ '--accent-color': switchItem.color }}>
      <div className="stage__canvas">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [3.2, 2.5, 3.7], fov: 38 }}
          gl={{ antialias: true, alpha: true }}
          onPointerMissed={() => onSelectPart(null)}
        >
          <ambientLight intensity={0.55} />
          <hemisphereLight args={['#8dd3ff', '#0a0d14', 0.7]} />
          <directionalLight
            position={[4, 7, 4]}
            intensity={2.4}
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-bias={-0.0005}
          />
          <pointLight position={[-3.5, 2, -3]} intensity={12} color="#a78bfa" distance={12} />
          <pointLight position={[3, 1.2, 3]} intensity={8} color={switchItem.color} distance={10} />

          <Suspense fallback={null}>
            <Environment resolution={128}>
              <Lightformer
                form="rect"
                intensity={1.6}
                color="#7dd3fc"
                position={[-3, 4, 2]}
                scale={[5, 5, 1]}
              />
              <Lightformer
                form="rect"
                intensity={1.2}
                color="#c4b5fd"
                position={[3, 2, -3]}
                scale={[4, 4, 1]}
              />
              <Lightformer form="ring" intensity={0.8} color="#ffffff" position={[0, 5, 0]} scale={3} />
            </Environment>

            <SwitchModel
              accent={switchItem.color}
              pressed={pressed}
              exploded={exploded}
              selectedPart={selectedPart}
              onSelectPart={onSelectPart}
              onPress={onPressPulse}
              showKeycap={showKeycap}
            />

            <ContactShadows
              position={[0, -0.12, 0]}
              opacity={0.6}
              scale={8}
              blur={2.6}
              far={3.2}
              resolution={512}
              color="#000000"
            />
            <Grid
              position={[0, -0.13, 0]}
              args={[10, 10]}
              cellSize={0.5}
              cellThickness={0.6}
              cellColor="#1b2a3b"
              sectionSize={2}
              sectionThickness={1}
              sectionColor="#29506b"
              fadeDistance={14}
              fadeStrength={1.2}
              infiniteGrid
            />
          </Suspense>

          <OrbitControls
            ref={controls}
            makeDefault
            enablePan={false}
            enableDamping
            dampingFactor={0.08}
            minDistance={2.4}
            maxDistance={7}
            minPolarAngle={0.2}
            maxPolarAngle={Math.PI / 2.05}
            autoRotate={autoRotate}
            autoRotateSpeed={1.1}
            target={[0, 0.45, 0]}
          />
        </Canvas>
      </div>

      <div className="stage__scanline" />
      <span className="stage__corner stage__corner--tl" />
      <span className="stage__corner stage__corner--tr" />
      <span className="stage__corner stage__corner--bl" />
      <span className="stage__corner stage__corner--br" />

      <div className="stage__hud">
        <div className="hud-top">
          <div className="hud-chip">
            <span className="hud-chip__label">Model / Procedural</span>
            <span className="hud-chip__value">{switchItem.code}</span>
          </div>
          <div className="hud-chip">
            <span className="hud-chip__label">Active profile</span>
            <span className="hud-chip__value hud-chip__value--accent">{switchItem.type}</span>
          </div>
        </div>

        <div className="hud-bottom">
          <div className="hud-hint">
            DRAG · ROTATE
            <br />
            SCROLL · ZOOM
            <br />
            CLICK · INSPECT
          </div>
          <div className="travel-meter">
            <div className="travel-meter__label">
              <span>TRAVEL</span>
              <span>{pressed ? switchItem.actuation : '0.0 mm'}</span>
            </div>
            <div className="travel-meter__track">
              <div
                className="travel-meter__fill"
                style={{ width: pressed ? '72%' : '8%' }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
