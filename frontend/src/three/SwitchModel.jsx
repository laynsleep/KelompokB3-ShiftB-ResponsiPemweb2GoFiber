import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

export default function SwitchModel({
  topHousing,
  bottomHousing,
  stemColor,
  spring,
  led,
  exploded,
  isPressing,
  autoRotate,
  showKeycap,
  selectedPart,
  onSelectPart,
}) {
  const rootRef = useRef();
  const topRef = useRef();
  const stemRef = useRef();
  const springRef = useRef();
  const leafRef = useRef();
  const bottomRef = useRef();
  const ledRef = useRef();
  const keycapRef = useRef();
  const pressProgress = useRef(0);

  const springGeo = useMemo(() => {
    const pts = [];
    const turns = 7;
    const count = 110;
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const angle = t * turns * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(angle) * 0.28, (t - 0.5) * 1.15, Math.sin(angle) * 0.28));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 100, 0.036, 8, false);
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (rootRef.current && autoRotate) {
      rootRef.current.rotation.y += dt * 0.55;
    }

    const targetPress = isPressing ? 1 : 0;
    pressProgress.current = THREE.MathUtils.lerp(
      pressProgress.current,
      targetPress,
      isPressing ? 0.42 : 0.24
    );

    const ex = exploded ? 1 : 0;
    const press = pressProgress.current;

    if (keycapRef.current) {
      const targetKeycapY = 2.05 + ex * 2.5 - press * 0.45;
      keycapRef.current.position.y = THREE.MathUtils.lerp(keycapRef.current.position.y, targetKeycapY, 0.2);
    }
    if (topRef.current) {
      topRef.current.position.y = THREE.MathUtils.lerp(topRef.current.position.y, ex * 1.9, 0.14);
    }
    if (stemRef.current) {
      const targetStemY = ex * 0.95 - press * 0.45;
      stemRef.current.position.y = THREE.MathUtils.lerp(stemRef.current.position.y, targetStemY, 0.28);
    }
    if (springRef.current) {
      const targetSpringY = 0.25 + ex * 0.15 - press * 0.22;
      const targetSpringScaleY = 1 - press * 0.42;
      springRef.current.position.y = THREE.MathUtils.lerp(springRef.current.position.y, targetSpringY, 0.28);
      springRef.current.scale.y = THREE.MathUtils.lerp(springRef.current.scale.y, targetSpringScaleY, 0.28);
    }
    if (leafRef.current) {
      leafRef.current.position.y = THREE.MathUtils.lerp(leafRef.current.position.y, ex * -0.18, 0.14);
    }
    if (ledRef.current) {
      ledRef.current.position.y = THREE.MathUtils.lerp(ledRef.current.position.y, 0.42 + ex * -0.45, 0.14);
    }
    if (bottomRef.current) {
      bottomRef.current.position.y = THREE.MathUtils.lerp(bottomRef.current.position.y, ex * -1.15, 0.14);
    }
  });

  const handleClick = (partKey) => (e) => {
    e.stopPropagation();
    if (onSelectPart) onSelectPart(partKey);
  };

  const emissiveFor = (partKey) => (selectedPart === partKey ? '#830000' : '#000000');
  const emissiveIntensityFor = (partKey) => (selectedPart === partKey ? 0.35 : 0);

  return (
    <group ref={rootRef} rotation={[0.35, 0.6, 0]}>
      {/* Optional Keycap */}
      {showKeycap && (
        <group ref={keycapRef} position={[0, 2.05, 0]} onClick={handleClick('keycap')}>
          <mesh position={[0, 0, 0]} castShadow>
            <boxGeometry args={[2.15, 0.85, 2.15]} />
            <meshStandardMaterial color="#FAF7F2" roughness={0.35} metalness={0.05} />
          </mesh>
          <mesh position={[0, 0.43, 0]}>
            <boxGeometry args={[1.65, 0.06, 1.65]} />
            <meshStandardMaterial color="#830000" roughness={0.4} />
          </mesh>
        </group>
      )}

      {/* 1. Bottom Housing & Gold Pins */}
      <group ref={bottomRef} onClick={handleClick('bottom')}>
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.1, 0.9, 2.1]} />
          <meshStandardMaterial
            color={bottomHousing.color}
            roughness={0.45}
            metalness={0.1}
            emissive={emissiveFor('bottom')}
            emissiveIntensity={emissiveIntensityFor('bottom')}
          />
        </mesh>
        <mesh position={[0, -0.65, 0]}>
          <cylinderGeometry args={[0.32, 0.35, 0.5, 24]} />
          <meshStandardMaterial color={bottomHousing.color} roughness={0.45} metalness={0.1} />
        </mesh>
        <mesh position={[-0.55, -0.72, -0.45]}>
          <boxGeometry args={[0.12, 0.65, 0.08]} />
          <meshStandardMaterial color="#D4AF37" roughness={0.25} metalness={0.85} />
        </mesh>
        <mesh position={[0.45, -0.72, -0.55]}>
          <boxGeometry args={[0.12, 0.65, 0.08]} />
          <meshStandardMaterial color="#D4AF37" roughness={0.25} metalness={0.85} />
        </mesh>
        {exploded && (
          <Html position={[1.45, -0.2, 0]} center>
            <div className="stage-3d-label">Bottom Housing ({bottomHousing.name})</div>
          </Html>
        )}
      </group>

      {/* 2. Contact Leaf */}
      <group ref={leafRef} onClick={handleClick('leaf')}>
        <mesh position={[0, 0.25, -0.55]}>
          <boxGeometry args={[0.95, 0.7, 0.1]} />
          <meshStandardMaterial
            color="#E5A93C"
            roughness={0.3}
            metalness={0.8}
            emissive={emissiveFor('leaf')}
            emissiveIntensity={emissiveIntensityFor('leaf')}
          />
        </mesh>
        {exploded && (
          <Html position={[-1.45, 0.25, -0.55]} center>
            <div className="stage-3d-label">Contact Leaf</div>
          </Html>
        )}
      </group>

      {/* 3. Helical Spring */}
      <mesh ref={springRef} geometry={springGeo} position={[0, 0.25, 0]} onClick={handleClick('spring')}>
        <meshStandardMaterial
          color={spring.color}
          roughness={0.2}
          metalness={0.9}
          emissive={emissiveFor('spring')}
          emissiveIntensity={emissiveIntensityFor('spring')}
        />
        {exploded && (
          <Html position={[1.25, 0.35, 0]} center>
            <div className="stage-3d-label">Spring ({spring.weight})</div>
          </Html>
        )}
      </mesh>

      {/* 4. SMD LED */}
      <group ref={ledRef} position={[0, 0.42, 0.68]} onClick={handleClick('led')}>
        <mesh>
          <boxGeometry args={[0.55, 0.16, 0.32]} />
          <meshStandardMaterial
            color={led.color}
            emissive={led.color}
            emissiveIntensity={0.95}
          />
        </mesh>
        <pointLight position={[0, 0.2, 0.1]} color={led.color} intensity={0.9} distance={3.5} />
        {exploded && (
          <Html position={[0, -0.25, 0.95]} center>
            <div className="stage-3d-label">LED ({led.name})</div>
          </Html>
        )}
      </group>

      {/* 5. MX Cross Stem */}
      <group ref={stemRef} onClick={handleClick('stem')}>
        <mesh position={[0, 0.7, 0]} castShadow>
          <boxGeometry args={[1.15, 0.75, 1.0]} />
          <meshStandardMaterial
            color={stemColor.color}
            roughness={0.3}
            metalness={0.05}
            emissive={emissiveFor('stem')}
            emissiveIntensity={emissiveIntensityFor('stem')}
          />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.14, 0.12, 0.65, 16]} />
          <meshStandardMaterial color={stemColor.color} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.32, 0]}>
          <boxGeometry args={[0.18, 0.6, 0.72]} />
          <meshStandardMaterial color={stemColor.color} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.32, 0]}>
          <boxGeometry args={[0.72, 0.6, 0.18]} />
          <meshStandardMaterial color={stemColor.color} roughness={0.3} />
        </mesh>
        {exploded && (
          <Html position={[-1.4, 1.15, 0]} center>
            <div className="stage-3d-label">MX Stem ({stemColor.name})</div>
          </Html>
        )}
      </group>

      {/* 6. Top Housing */}
      <group ref={topRef} onClick={handleClick('top')}>
        <mesh position={[0, 0.82, 0]}>
          <boxGeometry args={[2.08, 0.75, 2.08]} />
          <meshStandardMaterial
            color={topHousing.color}
            transparent={topHousing.opacity < 1}
            opacity={topHousing.opacity}
            roughness={0.15}
            metalness={0.05}
            emissive={emissiveFor('top')}
            emissiveIntensity={emissiveIntensityFor('top')}
          />
        </mesh>
        {exploded && (
          <Html position={[1.45, 1.1, 0]} center>
            <div className="stage-3d-label">Top Housing ({topHousing.name})</div>
          </Html>
        )}
      </group>
    </group>
  );
}
