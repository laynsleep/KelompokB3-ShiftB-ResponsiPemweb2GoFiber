import { useState } from 'react';
import LabTemplate from '../templates/LabTemplate';
import ControlPanel from '../organisms/ControlPanel';
import SwitchStage from '../organisms/SwitchStage';
import InspectorPanel from '../organisms/InspectorPanel';
import {
  BASE_CUSTOM_PRICE,
  BOTTOM_HOUSING_OPTIONS,
  LED_OPTIONS,
  LUBE_OPTIONS,
  SPRING_OPTIONS,
  STEM_COLOR_OPTIONS,
  STEM_TYPE_OPTIONS,
  TOP_HOUSING_OPTIONS,
  playSwitchSound,
} from '../../data/switches';

export default function PrototypePage({
  currentRoute,
  onNavigate,
  user,
  cartCount,
  onLogout,
  onAddToCart,
}) {
  const [topHousing, setTopHousing] = useState(TOP_HOUSING_OPTIONS[0]);
  const [bottomHousing, setBottomHousing] = useState(BOTTOM_HOUSING_OPTIONS[0]);
  const [stemType, setStemType] = useState(STEM_TYPE_OPTIONS[0]);
  const [stemColor, setStemColor] = useState(STEM_COLOR_OPTIONS[0]);
  const [spring, setSpring] = useState(SPRING_OPTIONS[1]);
  const [led, setLed] = useState(LED_OPTIONS[0]);
  const [lube, setLube] = useState(LUBE_OPTIONS[0]);

  const [exploded, setExploded] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [showKeycap, setShowKeycap] = useState(false);
  const [isPressing, setIsPressing] = useState(false);
  const [selectedPart, setSelectedPart] = useState(null);
  const [quantity, setQuantity] = useState(70);

  const unitPrice =
    BASE_CUSTOM_PRICE +
    topHousing.price +
    bottomHousing.price +
    stemType.price +
    spring.price +
    led.price +
    lube.price;

  const handlePressStart = () => {
    setIsPressing(true);
    playSwitchSound(stemType.name);
  };

  const handlePressEnd = () => {
    setIsPressing(false);
  };

  const handleAddCustom = () => {
    onAddToCart({
      id: `custom-${Date.now()}`,
      name: `Custom ${stemType.name} (${spring.weight})`,
      code: 'CUSTOM-3D',
      type: stemType.name,
      price: unitPrice,
      quantity,
      specSummary: `${topHousing.name} / ${bottomHousing.name} / ${stemColor.name} / ${led.name} / ${lube.name}`,
      image_url: '/images/hero_switch_lab.jpg',
    });
    onNavigate('/cart');
  };

  return (
    <LabTemplate
      currentRoute={currentRoute}
      onNavigate={onNavigate}
      user={user}
      cartCount={cartCount}
      onLogout={onLogout}
      leftPanel={
        <ControlPanel
          topHousing={topHousing}
          onSelectTopHousing={setTopHousing}
          bottomHousing={bottomHousing}
          onSelectBottomHousing={setBottomHousing}
          stemType={stemType}
          onSelectStemType={setStemType}
          stemColor={stemColor}
          onSelectStemColor={setStemColor}
          spring={spring}
          onSelectSpring={setSpring}
          led={led}
          onSelectLed={setLed}
          lube={lube}
          onSelectLube={setLube}
        />
      }
      stage={
        <SwitchStage
          topHousing={topHousing}
          bottomHousing={bottomHousing}
          stemColor={stemColor}
          spring={spring}
          led={led}
          exploded={exploded}
          onToggleExploded={() => setExploded((v) => !v)}
          autoRotate={autoRotate}
          onToggleAutoRotate={() => setAutoRotate((v) => !v)}
          showKeycap={showKeycap}
          onToggleKeycap={() => setShowKeycap((v) => !v)}
          isPressing={isPressing}
          onPressStart={handlePressStart}
          onPressEnd={handlePressEnd}
          selectedPart={selectedPart}
          onSelectPart={setSelectedPart}
        />
      }
      rightPanel={
        <InspectorPanel
          stemType={stemType}
          spring={spring}
          unitPrice={unitPrice}
          quantity={quantity}
          onChangeQuantity={setQuantity}
          onAddCustomToCart={handleAddCustom}
        />
      }
    />
  );
}
