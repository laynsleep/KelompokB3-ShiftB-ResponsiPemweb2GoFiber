export const BASE_CUSTOM_PRICE = 5800;

export const TOP_HOUSING_OPTIONS = [
  { id: 'pc-clear', name: 'Polycarbonate Clear', color: '#E2F1F0', opacity: 0.52, price: 0, meta: 'Transparan · +Rp 0' },
  { id: 'pc-smoke', name: 'Polycarbonate Smoke', color: '#52525B', opacity: 0.65, price: 300, meta: 'Smoked · +Rp 300' },
  { id: 'nylon-black', name: 'Nylon PA66 Hitam', color: '#1A1715', opacity: 1, price: 400, meta: 'Deep Thock · +Rp 400' },
  { id: 'pom-bone', name: 'POM Bone White', color: '#FAF7F2', opacity: 1, price: 500, meta: 'Creamy · +Rp 500' },
];

export const BOTTOM_HOUSING_OPTIONS = [
  { id: 'nylon-dark', name: 'Nylon PA66', color: '#1E293B', price: 0, meta: 'Warm Sound · +Rp 0' },
  { id: 'ink-crimson', name: 'Ink Crimson', color: '#830000', price: 450, meta: 'SwitchLab Spec · +Rp 450' },
  { id: 'pom-full', name: 'Full POM', color: '#26211E', price: 550, meta: 'Smooth · +Rp 550' },
];

export const STEM_TYPE_OPTIONS = [
  { id: 'Linear', name: 'Linear', preTravel: '2.0 mm', totalTravel: '4.0 mm', sound: 'Sunyi / Creamy', price: 0, meta: '2.0 / 4.0 mm · +Rp 0' },
  { id: 'Tactile', name: 'Tactile', preTravel: '1.8 mm', totalTravel: '3.8 mm', sound: 'Thocky Bump', price: 300, meta: '1.8 / 3.8 mm · +Rp 300' },
  { id: 'Clicky', name: 'Clicky', preTravel: '1.7 mm', totalTravel: '3.6 mm', sound: 'Crisp Clickbar', price: 500, meta: '1.7 / 3.6 mm · +Rp 500' },
];

export const STEM_COLOR_OPTIONS = [
  { id: 'crimson', name: 'Crimson Red', color: '#830000' },
  { id: 'teal', name: 'Teal Lab', color: '#0F766E' },
  { id: 'amber', name: 'Senja Amber', color: '#D97706' },
  { id: 'obsidian', name: 'Obsidian', color: '#111111' },
];

export const SPRING_OPTIONS = [
  { id: '45gf', name: '45 gf Light', weight: '45 gf', color: '#E5E7EB', price: 0, meta: 'Stainless · +Rp 0' },
  { id: '55gf', name: '55 gf Balanced', weight: '55 gf', color: '#D4AF37', price: 200, meta: 'Gold-Plated · +Rp 200' },
  { id: '62gf', name: '62 gf Progressive', weight: '62 gf', color: '#D4AF37', price: 350, meta: '2-Stage · +Rp 350' },
  { id: '67gf', name: '67 gf Heavy', weight: '67 gf', color: '#B45309', price: 400, meta: 'Long 20mm · +Rp 400' },
];

export const LED_OPTIONS = [
  { id: 'cyan', name: 'Ice Cyan', color: '#38BDF8', price: 0, meta: 'SMD · +Rp 0' },
  { id: 'crimson', name: 'Crimson Glow', color: '#830000', price: 150, meta: 'SMD · +Rp 150' },
  { id: 'white', name: 'Pure White', color: '#FFFFFF', price: 0, meta: 'SMD · +Rp 0' },
];

export const LUBE_OPTIONS = [
  { id: 'factory', name: 'Factory Lubed', price: 0, meta: 'Standar · +Rp 0' },
  { id: 'krytox', name: 'Krytox 205g0 Hand', price: 1200, meta: 'Manual · +Rp 1.200' },
];

export const FALLBACK_CATEGORIES = [
  { id: 1, name: 'Linear', description: 'Switch mulus tanpa bump taktil maupun bunyi klik.' },
  { id: 2, name: 'Tactile', description: 'Switch dengan umpan balik bump taktil di titik aktuasi.' },
  { id: 3, name: 'Clicky', description: 'Switch dengan bunyi klik mekanis tegas.' },
];

export const FALLBACK_PRODUCTS = [
  {
    id: 1,
    name: 'Crimson Linear',
    code: 'SW-L45',
    type: 'Linear',
    force: 45,
    actuation: 2.0,
    travel: 4.0,
    sound: 'Sunyi',
    price: 85000,
    stock: 12,
    description: 'Switch linear halus dengan toleransi stem presisi untuk mengetik cepat.',
    image_url: '/images/switch_linear_teal.svg',
    category_id: 1,
    category: { id: 1, name: 'Linear' },
  },
  {
    id: 2,
    name: 'Senja Amber Tactile',
    code: 'SW-T67',
    type: 'Tactile',
    force: 67,
    actuation: 1.8,
    travel: 3.8,
    sound: 'Thocky',
    price: 72000,
    stock: 45,
    description: 'Bump taktil bulat dan responsif dengan karakter suara dalam.',
    image_url: '/images/switch_tactile_amber.svg',
    category_id: 2,
    category: { id: 2, name: 'Tactile' },
  },
  {
    id: 3,
    name: 'Slate Clickbar V2',
    code: 'SW-C58',
    type: 'Clicky',
    force: 58,
    actuation: 1.7,
    travel: 3.6,
    sound: 'Crisp Click',
    price: 68000,
    stock: 8,
    description: 'Mekanisme clickbar ganda untuk klik tajam saat tekan dan lepas.',
    image_url: '/images/switch_clicky_slate.svg',
    category_id: 3,
    category: { id: 3, name: 'Clicky' },
  },
];

export function formatRp(value) {
  const num = Number(value) || 0;
  return 'Rp ' + num.toLocaleString('id-ID');
}

let audioCtx = null;

export function playSwitchSound(type = 'Linear') {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    if (type === 'Clicky') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(1450, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.035);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    } else if (type === 'Tactile') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(380, now);
      osc.frequency.exponentialRampToValueAtTime(125, now + 0.055);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.05);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    }

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  } catch {
    // Ignore audio errors when autoplay is blocked
  }
}
