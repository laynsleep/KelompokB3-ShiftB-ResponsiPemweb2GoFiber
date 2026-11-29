import { useEffect, useState } from 'react';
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
import { api } from '../../lib/api';

export default function PrototypePage({
  currentRoute,
  onNavigate,
  user,
  onLogout,
}) {
  const [topHousing, setTopHousing] = useState(TOP_HOUSING_OPTIONS[0]);
  const [bottomHousing, setBottomHousing] = useState(BOTTOM_HOUSING_OPTIONS[0]);
  const [stemType, setStemType] = useState(STEM_TYPE_OPTIONS[0]);
  const [stemColor, setStemColor] = useState(STEM_COLOR_OPTIONS[0]);
  const [spring, setSpring] = useState(SPRING_OPTIONS[0]);
  const [led, setLed] = useState(LED_OPTIONS[0]);
  const [lube, setLube] = useState(LUBE_OPTIONS[0]);

  const [exploded, setExploded] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [showKeycap, setShowKeycap] = useState(false);
  const [isPressing, setIsPressing] = useState(false);
  const [selectedPart, setSelectedPart] = useState(null);
  const [quantity, setQuantity] = useState(10);
  const [categories, setCategories] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.categories
      .list()
      .then((res) => {
        if (active) setCategories(Array.isArray(res?.data) ? res.data : []);
      })
      .catch(() => {
        if (active) setError('Gagal memuat kategori switch.');
      });
    return () => {
      active = false;
    };
  }, []);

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

  const handleCreateOrder = async () => {
    setError('');

    if (!user) {
      setError('Masuk terlebih dahulu untuk membuat pesanan.');
      onNavigate('/login');
      return;
    }

    const category = categories.find((c) => c.name === stemType.name);
    if (!category) {
      setError(`Kategori ${stemType.name} belum tersedia. Tambahkan dulu di tab Kategori.`);
      return;
    }

    setSaving(true);
    let createdProduct = null;
    try {
      const created = await api.products.create({
        name: `Custom ${stemType.name} (${spring.weight})`,
        code: `CUSTOM-${Date.now()}`,
        category_id: category.id,
        force: parseInt(spring.weight, 10),
        actuation: parseFloat(stemType.preTravel),
        travel: parseFloat(stemType.totalTravel),
        sound: stemType.sound,
        price: unitPrice,
        stock: quantity,
        description: [
          `Profil ${stemType.name} · ${spring.name}`,
          `${topHousing.name} / ${bottomHousing.name}`,
          `Stem ${stemColor.name} · LED ${led.name} · ${lube.name}`,
        ].join('\n'),
        image_url: '/images/hero_switch_lab.svg',
      });

      createdProduct = created?.data;
      if (!createdProduct?.id) throw new Error('Produk berhasil dibuat, tetapi ID tidak diterima.');

      await api.orders.create({
        product_id: createdProduct.id,
        buyer_name: user.name || 'Pelanggan',
        quantity,
      });
      onNavigate('/account');
    } catch (err) {
      const detail = err.message || 'Gagal membuat pesanan dari konfigurasi ini.';
      setError(
        createdProduct?.id
          ? `Produk #${createdProduct.id} tersimpan, tetapi pesanan gagal: ${detail}`
          : detail,
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <LabTemplate
      currentRoute={currentRoute}
      onNavigate={onNavigate}
      user={user}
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
          onCreateOrder={handleCreateOrder}
          saving={saving}
          error={error}
        />
      }
    />
  );
}
