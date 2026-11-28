import { useEffect, useMemo, useRef, useState } from 'react'
import LabTemplate from '../templates/LabTemplate.jsx'
import ControlPanel from '../organisms/ControlPanel.jsx'
import InspectorPanel from '../organisms/InspectorPanel.jsx'
import SwitchStage from '../organisms/SwitchStage.jsx'
import { SWITCHES } from '../../data/switches.js'

export default function PrototypePage() {
  const [activeId, setActiveId] = useState('linear')
  const [selectedPart, setSelectedPart] = useState(null)
  const [exploded, setExploded] = useState(false)
  const [autoRotate, setAutoRotate] = useState(false)
  const [showKeycap, setShowKeycap] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [resetToken, setResetToken] = useState(0)
  const pulseTimer = useRef(null)

  const switchItem = useMemo(
    () => SWITCHES.find((item) => item.id === activeId) ?? SWITCHES[0],
    [activeId],
  )

  useEffect(() => () => clearTimeout(pulseTimer.current), [])

  const handleSelectSwitch = (id) => {
    setActiveId(id)
    setPressed(false)
  }

  const handlePressPulse = () => {
    setPressed(true)
    clearTimeout(pulseTimer.current)
    pulseTimer.current = setTimeout(() => setPressed(false), 260)
  }

  const handlePressStart = () => {
    clearTimeout(pulseTimer.current)
    setPressed(true)
  }

  const handlePressEnd = () => {
    clearTimeout(pulseTimer.current)
    setPressed(false)
  }

  return (
    <LabTemplate
      left={
        <ControlPanel switchItem={switchItem} activeId={activeId} onSelect={handleSelectSwitch} />
      }
      center={
        <SwitchStage
          switchItem={switchItem}
          pressed={pressed}
          exploded={exploded}
          autoRotate={autoRotate}
          showKeycap={showKeycap}
          selectedPart={selectedPart}
          onSelectPart={setSelectedPart}
          onPressPulse={handlePressPulse}
          resetToken={resetToken}
        />
      }
      right={
        <InspectorPanel
          selectedPart={selectedPart}
          onSelectPart={setSelectedPart}
          exploded={exploded}
          onExplodedChange={setExploded}
          autoRotate={autoRotate}
          onAutoRotateChange={setAutoRotate}
          showKeycap={showKeycap}
          onShowKeycapChange={setShowKeycap}
          pressed={pressed}
          onPressStart={handlePressStart}
          onPressEnd={handlePressEnd}
          onReset={() => setResetToken((token) => token + 1)}
        />
      }
    />
  )
}
