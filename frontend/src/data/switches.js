export const SWITCHES = [
  {
    id: 'linear',
    name: 'Crimson Linear',
    type: 'Linear',
    code: 'SW-L45',
    color: '#ff5d73',
    force: '45 gf',
    actuation: '2.0 mm',
    travel: '4.0 mm',
    sound: 'Sunyi',
    feel: 'Mulus, tanpa bump',
    description:
      'Perjalanan stem yang sepenuhnya mulus dari atas sampai bawah. Cocok untuk gaming karena respons cepat dan tidak ada hambatan taktil.',
    tags: ['Gaming', 'Smooth', '55 dB'],
  },
  {
    id: 'tactile',
    name: 'Amber Tactile',
    type: 'Tactile',
    code: 'SW-T55',
    color: '#d99a63',
    force: '55 gf',
    actuation: '2.0 mm',
    travel: '4.0 mm',
    sound: 'Moderat',
    feel: 'Bump di tengah travel',
    description:
      'Ada tonjakan feedback pada titik aktuasi sehingga jari tahu kapan tombol terbaca. Pilihan populer untuk mengetik sehari-hari.',
    tags: ['Typing', 'Bump', '58 dB'],
  },
  {
    id: 'clicky',
    name: 'Azure Clicky',
    type: 'Clicky',
    code: 'SW-C60',
    color: '#5aa9ff',
    force: '60 gf',
    actuation: '2.2 mm',
    travel: '4.0 mm',
    sound: 'Klik tajam',
    feel: 'Click-jacket',
    description:
      'Mekanisme click jacket menghasilkan suara klik yang tajam dan feedback yang sangat jelas. Karakter paling “berisik” dari ketiganya.',
    tags: ['Clicky', 'Feedback', '65 dB'],
  },
]

export const PARTS = [
  {
    id: 'top',
    name: 'Top Housing',
    code: 'AT-01',
    description:
      'Casing atas transparan yang menjaga stem tetap terarah dan melindungi mekanisme internal.',
  },
  {
    id: 'stem',
    name: 'Stem',
    code: 'AT-02',
    description:
      'Bagian bergerak berbentuk salib. Warna stem menjadi identitas visual tiap tipe switch.',
  },
  {
    id: 'spring',
    name: 'Spring',
    code: 'AT-03',
    description:
      'Pegas yang menentukan berat tekanan dan mengembalikan stem ke posisi awal.',
  },
  {
    id: 'base',
    name: 'Bottom Housing',
    code: 'AT-04',
    description:
      'Rumah bawah tempat pegas berpijak dan tempat kontak listrik berkumpul.',
  },
  {
    id: 'pins',
    name: 'Contact Pins',
    code: 'AT-05',
    description:
      'Dua pin logam yang menyalurkan sinyal ke PCB saat kontak tertutup.',
  },
  {
    id: 'led',
    name: 'LED Slot',
    code: 'AT-06',
    description:
      'Ruangan untuk LED SMD/SK6812 yang memberi efek backlight pada switch.',
  },
]
