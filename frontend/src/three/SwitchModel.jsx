import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

/* Membuat path persegi dengan sudut membulat — dipakai untuk housing & lubang stem. */
function roundedPath(Target, width, height, radius) {
  const path = new Target()
  const x = -width / 2
  const y = -height / 2

  path.moveTo(x + radius, y)
  path.lineTo(x + width - radius, y)
  path.quadraticCurveTo(x + width, y, x + width, y + radius)
  path.lineTo(x + width, y + height - radius)
  path.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  path.lineTo(x + radius, y + height)
  path.quadraticCurveTo(x, y + height, x, y + height - radius)
  path.lineTo(x, y + radius)
  path.quadraticCurveTo(x, y, x + radius, y)
  path.closePath()

  return path
}

function Surface({ color, selected, glow = '#ffffff', ...props }) {
  return (
    <meshStandardMaterial
      color={color}
      metalness={0.34}
      roughness={0.42}
      emissive={selected ? glow : '#000000'}
      emissiveIntensity={selected ? 0.55 : 0}
      {...props}
    />
  )
}

function Part({ id, onSelect, children, ...props }) {
  return (
    <group
      {...props}
      onClick={(event) => {
        event.stopPropagation()
        onSelect(id)
      }}
      onPointerOver={(event) => {
        event.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto'
      }}
    >
      {children}
    </group>
  )
}

const EXPLODED_LABELS = [
  { id: 'top', y: 1.62, text: 'TOP HOUSING' },
  { id: 'stem', y: 1.24, text: 'STEM' },
  { id: 'spring', y: 0.58, text: 'SPRING' },
  { id: 'base', y: -0.14, text: 'BOTTOM HOUSING' },
  { id: 'pins', y: -0.54, text: 'CONTACT PINS' },
]

export default function SwitchModel({
  accent,
  pressed,
  exploded,
  selectedPart,
  onSelectPart,
  onPress,
  showKeycap,
}) {
  const topRef = useRef(null)
  const stemRef = useRef(null)
  const springRef = useRef(null)
  const baseRef = useRef(null)
  const pinsRef = useRef(null)
  const keycapRef = useRef(null)
  const press = useRef(0)
  const explode = useRef(0)

  const topGeometry = useMemo(() => {
    const shape = roundedPath(THREE.Shape, 1.72, 1.72, 0.13)
    shape.holes.push(roundedPath(THREE.Path, 0.68, 0.68, 0.07))

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.3,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 2,
      curveSegments: 6,
    })
  }, [])

  const stemGeometry = useMemo(() => {
    const points = [
      [-0.085, -0.44],
      [0.085, -0.44],
      [0.085, -0.085],
      [0.44, -0.085],
      [0.44, 0.085],
      [0.085, 0.085],
      [0.085, 0.44],
      [-0.085, 0.44],
      [-0.085, 0.085],
      [-0.44, 0.085],
      [-0.44, -0.085],
      [-0.085, -0.085],
    ]
    const shape = new THREE.Shape()
    shape.moveTo(points[0][0], points[0][1])
    points.slice(1).forEach(([x, y]) => shape.lineTo(x, y))
    shape.closePath()

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.018,
      bevelSegments: 2,
    })
  }, [])

  const springGeometry = useMemo(() => {
    const points = []
    const turns = 6
    for (let i = 0; i <= 180; i += 1) {
      const t = i / 180
      const angle = t * Math.PI * 2 * turns
      points.push(
        new THREE.Vector3(Math.cos(angle) * 0.2, t * 0.42, Math.sin(angle) * 0.2),
      )
    }
    const curve = new THREE.CatmullRomCurve3(points)
    return new THREE.TubeGeometry(curve, 220, 0.024, 7, false)
  }, [])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    press.current = THREE.MathUtils.damp(press.current, pressed ? 1 : 0, 14, dt)
    explode.current = THREE.MathUtils.damp(explode.current, exploded ? 1 : 0, 6, dt)

    const p = press.current
    const e = explode.current

    if (topRef.current) topRef.current.position.y = 0.64 + e * 0.62
    if (stemRef.current) stemRef.current.position.y = 0.6 - p * 0.2 + e * 0.3
    if (springRef.current) {
      springRef.current.position.y = 0.11 + e * 0.02
      springRef.current.scale.y = 1 - p * 0.42
    }
    if (baseRef.current) baseRef.current.position.y = -e * 0.2
    if (pinsRef.current) pinsRef.current.position.y = -e * 0.46
    if (keycapRef.current) keycapRef.current.position.y = 1.32 - p * 0.2 + e * 1.05
  })

  const selected = (id) => selectedPart === id

  const handleSelect = (id) => {
    onSelectPart(selectedPart === id ? null : id)
    if (id === 'stem' || id === 'top') onPress()
  }

  return (
    <group>
      {/* BOTTOM HOUSING */}
      <group ref={baseRef}>
        <Part id="base" onSelect={handleSelect}>
          <RoundedBox
            args={[1.76, 0.5, 1.76]}
            radius={0.09}
            smoothness={4}
            position={[0, 0.25, 0]}
            castShadow
            receiveShadow
          >
            <Surface
              color="#161b26"
              selected={selected('base')}
              glow="#93c5fd"
              metalness={0.42}
              roughness={0.5}
            />
          </RoundedBox>
          <mesh position={[0, 0.03, 0]} receiveShadow>
            <boxGeometry args={[1.5, 0.055, 1.5]} />
            <meshStandardMaterial color="#090c13" roughness={0.75} />
          </mesh>
          {[-0.66, 0.66].map((x) => (
            <mesh key={x} position={[x, 0.31, 0]} castShadow>
              <boxGeometry args={[0.12, 0.34, 1.22]} />
              <meshStandardMaterial color="#222b3a" metalness={0.3} roughness={0.5} />
            </mesh>
          ))}
        </Part>
      </group>

      {/* SPRING */}
      <group ref={springRef}>
        <Part id="spring" onSelect={handleSelect}>
          <mesh geometry={springGeometry} castShadow>
            <Surface
              color="#cbd5e1"
              selected={selected('spring')}
              glow="#ffffff"
              metalness={0.88}
              roughness={0.22}
            />
          </mesh>
        </Part>
      </group>

      {/* CONTACT PINS */}
      <group ref={pinsRef}>
        <Part id="pins" onSelect={handleSelect}>
          {[-0.38, 0.38].map((x) => (
            <mesh key={x} position={[x, -0.11, 0.16]} castShadow>
              <cylinderGeometry args={[0.045, 0.045, 0.3, 12]} />
              <Surface
                color="#d4a85b"
                selected={selected('pins')}
                glow="#ffffff"
                metalness={0.9}
                roughness={0.24}
              />
            </mesh>
          ))}
          <mesh position={[0, -0.08, -0.16]}>
            <cylinderGeometry args={[0.11, 0.11, 0.22, 12]} />
            <meshStandardMaterial color="#1b2230" roughness={0.6} />
          </mesh>
        </Part>
      </group>

      {/* STEM */}
      <group ref={stemRef}>
        <Part id="stem" onSelect={handleSelect}>
          <RoundedBox
            args={[0.54, 0.3, 0.54]}
            radius={0.035}
            smoothness={3}
            position={[0, 0.13, 0]}
            castShadow
          >
            <Surface
              color={accent}
              selected={selected('stem')}
              glow="#ffffff"
              roughness={0.33}
            />
          </RoundedBox>
          <mesh
            geometry={stemGeometry}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.27, 0]}
            castShadow
          >
            <Surface
              color={accent}
              selected={selected('stem')}
              glow="#ffffff"
              roughness={0.3}
            />
          </mesh>
        </Part>
      </group>

      {/* TOP HOUSING */}
      <group ref={topRef}>
        <Part id="top" onSelect={handleSelect}>
          <mesh
            geometry={topGeometry}
            rotation={[-Math.PI / 2, 0, 0]}
            castShadow
            receiveShadow
          >
            <Surface
              color="#2b3648"
              selected={selected('top')}
              glow={accent}
              transparent
              opacity={0.6}
              depthWrite={false}
              side={THREE.DoubleSide}
              metalness={0.2}
              roughness={0.22}
            />
          </mesh>
          {[
            [-0.7, -0.7],
            [0.7, -0.7],
            [-0.7, 0.7],
            [0.7, 0.7],
          ].map(([x, z]) => (
            <mesh key={`${x}-${z}`} position={[x, 0.14, z]} castShadow>
              <cylinderGeometry args={[0.07, 0.07, 0.3, 12]} />
              <meshStandardMaterial color="#3b4658" metalness={0.35} roughness={0.42} />
            </mesh>
          ))}
        </Part>
      </group>

      {/* LED SLOT */}
      <Part id="led" onSelect={handleSelect}>
        <mesh position={[0, 0.3, -0.87]} castShadow>
          <boxGeometry args={[0.3, 0.16, 0.14]} />
          <Surface
            color={accent}
            selected={selected('led')}
            glow="#ffffff"
            emissive={accent}
            emissiveIntensity={selected('led') ? 0.9 : 0.28}
            roughness={0.3}
          />
        </mesh>
      </Part>

      {/* KEYCAP (opsional) */}
      {showKeycap && (
        <group ref={keycapRef} position={[0, 1.32, 0]}>
          <Part id="stem" onSelect={handleSelect}>
            <RoundedBox args={[1.5, 0.4, 1.5]} radius={0.075} smoothness={4} castShadow>
              <meshPhysicalMaterial
                color="#dbe4f0"
                transparent
                opacity={0.32}
                transmission={0.25}
                thickness={0.4}
                roughness={0.26}
                metalness={0.08}
                side={THREE.DoubleSide}
              />
            </RoundedBox>
            <mesh position={[0, -0.19, 0]}>
              <boxGeometry args={[0.48, 0.04, 0.48]} />
              <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.35} />
            </mesh>
          </Part>
        </group>
      )}

      {/* LABEL KOMPONEN SAAT EXPLODED VIEW */}
      {exploded &&
        EXPLODED_LABELS.map((label) => (
          <Html
            key={label.id}
            position={[1.32, label.y, 0]}
            center
            distanceFactor={8}
            className="part-label"
          >
            {label.text}
          </Html>
        ))}
    </group>
  )
}
