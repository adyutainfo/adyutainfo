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
