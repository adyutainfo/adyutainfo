/**
 * Single source of truth for published Adyuta service tariffs.
 * Editorial Markdown must never contain tariff amounts.
 */
export const serviceTariffs = {
  skpAhliK3Umum: {
    id: 'skp-ahli-k3-umum',
    name: 'Perpanjangan SKP Ahli K3 Umum',
    amount: 2_650_000,
    unit: 'per orang',
    status: 'public',
    description: 'Tarif layanan standar perpanjangan SKP Ahli K3 Umum, termasuk biaya resmi pemerintah/PNBP yang berlaku untuk proses standar.',
    includes: [
      'Konsultasi awal gratis bersama tim Adyuta.',
      'Biaya resmi pemerintah/PNBP yang berlaku untuk proses standar.',
      'Pemeriksaan awal kategori dan status dokumen.',
      'Pendampingan administrasi dan pengajuan sesuai SOP serta akses resmi.',
      'Informasi perkembangan proses dan tindak lanjut administrasi.',
    ],
    excludes: [
      'Pajak yang berlaku dan biaya eksternal yang disetujui.',
      'Penanganan kasus khusus seperti dokumen kedaluwarsa, mutasi, atau koreksi data kompleks; dikenakan penawaran terpisah.',
    ],
  },

  sioOperator: {
    id: 'sio-operator',
    name: 'Perpanjangan Lisensi K3 / SIO Operator',
    amount: 2_250_000,
    unit: 'per orang',
    status: 'public',
    description: 'Tarif layanan standar pendampingan perpanjangan Lisensi K3/SIO Operator untuk kategori yang telah diverifikasi, termasuk biaya resmi pemerintah/PNBP yang berlaku untuk proses standar.',
    includes: [
      'Konsultasi awal gratis bersama Rita pukul 09.00–17.00 WIB.',
      'Biaya resmi pemerintah/PNBP yang berlaku untuk proses standar.',
      'Pemeriksaan awal nama dokumen, rumpun alat, kelas/kualifikasi, dan masa berlaku.',
      'Pendampingan administrasi dan pengajuan sesuai SOP serta akses resmi setelah kelayakan dikonfirmasi.',
      'Informasi perkembangan proses dan tindak lanjut administrasi.',
    ],
    excludes: [
      'Pajak yang berlaku dan biaya eksternal yang disetujui.',
      'Penanganan kasus kedaluwarsa, mutasi, kehilangan dokumen, atau koreksi data kompleks; ditawarkan terpisah setelah pemeriksaan.',
    ],
  },
} as const;

export type ServiceTariffId = keyof typeof serviceTariffs;

export interface ServiceManifestEntry {
  category: string;
  productName: string;
  activation: 'active' | 'consultation' | 'guide';
  tariffId?: ServiceTariffId;
  showTariff: boolean;
}

export const serviceManifest: Record<string, ServiceManifestEntry> = {
  'perpanjangan-skp-ahli-k3-umum': {
    category: 'SKP Ahli K3 Umum',
    productName: 'Perpanjangan SKP Ahli K3 Umum',
    activation: 'active',
    tariffId: 'skpAhliK3Umum',
    showTariff: true,
  },

  'perpanjangan-sio-operator': {
    category: 'Lisensi K3 / SIO Operator',
    productName: 'Perpanjangan Lisensi K3 / SIO Operator',
    activation: 'active',
    tariffId: 'sioOperator',
    showTariff: true,
  },

  'perpanjangan-skp-ahli-k3-paa': {
    category: 'SKP Ahli K3 PAA',
    productName: 'Perpanjangan SKP Ahli K3 Bidang Pesawat Angkat dan Pesawat Angkut',
    activation: 'consultation',
    showTariff: false,
  },

  'perpanjangan-skp-ahli-k3-elevator-eskalator': {
    category: 'SKP Ahli K3 Elevator dan Eskalator',
    productName: 'Perpanjangan SKP Ahli K3 Elevator dan Eskalator',
    activation: 'consultation',
    showTariff: false,
  },

  'perpanjangan-sio-juru-ikat-rigger': {
    category: 'Lisensi K3 Juru Ikat (Rigger)',
    productName: 'Perpanjangan Lisensi K3 Juru Ikat (Rigger)',
    activation: 'consultation',
    showTariff: false,
  },

  'perpanjangan-lisensi-teknisi-bejana-tekanan': {
    category: 'Lisensi Teknisi Bejana Tekanan/Tangki Timbun',
    productName: 'Perpanjangan Lisensi Teknisi Bejana Tekanan/Tangki Timbun',
    activation: 'consultation',
    showTariff: false,
  },

  'perpanjangan-lisensi-teknisi-k3-elevator-eskalator': {
    category: 'Lisensi Teknisi K3 Elevator dan Eskalator',
    productName: 'Perpanjangan Lisensi Teknisi K3 Elevator dan Eskalator',
    activation: 'consultation',
    showTariff: false,
  },

  'perpanjangan-lisensi-ptp': {
    category: 'Lisensi Operator/Teknisi PTP',
    productName: 'Perpanjangan Lisensi PTP',
    activation: 'consultation',
    showTariff: false,
  },

  'perpanjangan-sio-paa': {
    category: 'Lisensi K3 Operator Pesawat Angkat dan Pesawat Angkut',
    productName: 'Perpanjangan Lisensi K3 Operator PAA',
    activation: 'consultation',
    showTariff: false,
  },

  'perpanjangan-sio-pesawat-uap': {
    category: 'Lisensi K3 Operator Pesawat Uap',
    productName: 'Perpanjangan Lisensi K3 Operator Pesawat Uap',
    activation: 'consultation',
    showTariff: false,
  },

  'perpanjangan-sio-operator-gondola': {
    category: 'Lisensi K3 Operator Gondola',
    productName: 'Perpanjangan Lisensi K3 Operator Gondola',
    activation: 'consultation',
    showTariff: false,
  },

  'perpanjangan-sio-operator-mobile-crane': {
    category: 'Lisensi K3 Operator Mobile Crane',
    productName: 'Perpanjangan Lisensi K3 Operator Mobile Crane',
    activation: 'consultation',
    showTariff: false,
  },

  'perpanjangan-sio-operator-overhead-crane': {
    category: 'Lisensi K3 Operator Overhead Crane',
    productName: 'Perpanjangan Lisensi K3 Operator Overhead Crane',
    activation: 'consultation',
    showTariff: false,
  },

  'perpanjangan-sio-operator-tower-crane': {
    category: 'Lisensi K3 Operator Tower Crane',
    productName: 'Perpanjangan Lisensi K3 Operator Tower Crane',
    activation: 'consultation',
    showTariff: false,
  },

  'perpanjangan-lisensi-operator-crane': {
    category: 'Panduan Lisensi Operator Crane',
    productName: 'Panduan Perpanjangan Lisensi Operator Crane',
    activation: 'guide',
    showTariff: false,
  },

  'perpanjangan-lisensi-operator-forklift': {
    category: 'Panduan Lisensi Operator Forklift',
    productName: 'Panduan Perpanjangan Lisensi Operator Forklift',
    activation: 'guide',
    showTariff: false,
  },

  'perpanjangan-lisensi-operator-k3-elevator-eskalator': {
    category: 'Panduan Lisensi Operator Elevator dan Eskalator',
    productName: 'Panduan Perpanjangan Lisensi Operator K3 Elevator dan Eskalator',
    activation: 'guide',
    showTariff: false,
  },

  'perpanjangan-lisensi-elevator-eskalator': {
    category: 'Perpanjangan SIO dan SKP K3 Elevator dan Eskalator',
    productName: 'Perpanjangan SIO dan SKP K3 Elevator dan Eskalator',
    activation: 'guide',
    showTariff: false,
  },

  'perpanjangan-sio-operator-alat-berat': {
    category: 'Perpanjangan Lisensi K3 Operator Alat Berat',
    productName: 'Perpanjangan Lisensi K3 Operator Alat Berat',
    activation: 'guide',
    showTariff: false,
  },

  'perpanjangan-sio-operator-dump-truck': {
    category: 'Perpanjangan Lisensi K3 Operator Dump Truck',
    productName: 'Perpanjangan Lisensi K3 Operator Dump Truck',
    activation: 'guide',
    showTariff: false,
  },

  'perpanjangan-sio-operator-robotik-konveyor': {
    category: 'Lisensi K3 Operator Robotik dan Konveyor',
    productName: 'Perpanjangan Lisensi K3 Operator Robotik dan Konveyor',
    activation: 'guide',
    showTariff: false,
  },

  'perpanjangan-sio-operator-dongkrak-lier': {
    category: 'Lisensi K3 Operator Dongkrak dan Lier',
    productName: 'Perpanjangan Lisensi K3 Operator Dongkrak dan Lier',
    activation: 'guide',
    showTariff: false,
  },

  'perpanjangan-sio-operator-alat-angkat-pengatur-posisi': {
    category: 'Lisensi K3 Operator Alat Angkat Pengatur Posisi Benda Kerja',
    productName: 'Perpanjangan Lisensi K3 Operator Alat Angkat Pengatur Posisi Benda Kerja',
    activation: 'guide',
    showTariff: false,
  },

  'perpanjangan-sio-operator-passenger-hoist': {
    category: 'Lisensi K3 Operator Passenger Hoist',
    productName: 'Perpanjangan Lisensi K3 Operator Passenger Hoist',
    activation: 'guide',
    showTariff: false,
  },

  'perpanjangan-sio-operator-hydraulic-drilling-piling': {
    category: 'Lisensi K3 Operator Hydraulic Drilling Rig dan Piling Crane',
    productName: 'Perpanjangan Lisensi K3 Operator Hydraulic Drilling Rig dan Piling Crane',
    activation: 'guide',
    showTariff: false,
  },

  'perpanjangan-sio-operator-kereta': {
    category: 'Lisensi K3 Operator Kereta',
    productName: 'Perpanjangan Lisensi K3 Operator Kereta dan Wahana',
    activation: 'guide',
    showTariff: false,
  },

  'perpanjangan-sio-operator-personal-basket': {
    category: 'Lisensi K3 Operator Personal Basket',
    productName: 'Perpanjangan Lisensi K3 Operator Personal Basket',
    activation: 'guide',
    showTariff: false,
  },
};

export function getServiceManifestEntry(serviceSlug: string): ServiceManifestEntry {
  const entry = serviceManifest[serviceSlug];
  if (!entry) throw new Error(`Service manifest entry missing for "${serviceSlug}".`);
  return entry;
}

export function getPublicServiceTariff(serviceSlug: string) {
  const entry = getServiceManifestEntry(serviceSlug);
  if (!entry.showTariff || !entry.tariffId) return undefined;
  const tariff = serviceTariffs[entry.tariffId];
  return tariff.status === 'public' ? tariff : undefined;
}
