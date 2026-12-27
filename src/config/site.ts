/**
 * Identitas dan kontak situs.
 *
 * Satu-satunya tempat nomor telepon, alamat, dan akun sosial ditulis.
 * Komponen theme tidak boleh memuat nilai-nilai ini secara literal.
 * Nomor dan email lama (081336381010, (0254) 7879220, info@adyutabuanamandiri.com)
 * sudah dihentikan dan ditolak oleh scripts/check-published-content.mjs.
 */

import { resolveSiteUrl } from '../../scripts/site-url.mjs';

const domain = resolveSiteUrl();

export const site = {
  legalName: 'PT Adyuta Buana Mandiri',
  name: 'PT Adyuta Buana Mandiri',
  shortName: 'Adyuta',
  alternateName: 'Adyuta',
  tagline: 'Professional HSE Training & Consulting',
  description:
    'Pusat pelatihan dan konsultansi K3 di Cilegon, Banten. Program sertifikasi Kemnaker dan BNSP untuk operator, teknisi, dan ahli K3.',
  whatsapp: '6285883583090',
  whatsappDisplay: '+62 858-8358-3090',
  email: 'adyutainfo@gmail.com',
  taxId: '636062713417000',
  nib: '1003220003794',
  address: {
    street: 'Griya Sambirata Permai 2 No. 3',
    village: 'Cibeber',
    city: 'Cilegon',
    province: 'Banten',
    postalCode: '42423',
    country: 'ID',
    full: 'Griya Sambirata Permai 2 No. 3, Cibeber, Cilegon, Banten',
  },
  trainingVenue: {
    name: 'Adyuta Academy',
    streetAddress: 'Griya Sambirata Permai 2 No. 3',
    addressLocality: 'Cilegon',
    addressRegion: 'Banten',
    postalCode: '42423',
    addressCountry: 'ID',
  },
  hours: {
    days: 'Senin–Jumat',
    time: '08.00–17.00 WIB',
  },
  socials: {
    facebook: 'https://www.facebook.com/adyutabuanamandiri',
    instagram: 'https://www.instagram.com/adyutabuanamandiri',
    linkedin: 'https://www.linkedin.com/company/adyutabuanamandiri',
    youtube: 'https://www.youtube.com/@adyutabuanamandiri',
  },
  domain,
  googleSiteVerification: 'yGrEMUypX-3uIg3khhcYoO1ORdYshNSvSaVudqqk5ds',
  logo: {
    horizontalLight: '/images/adyuta-buana-mandiri-logo-mark-48.webp',
    horizontalDark: '/images/adyuta-buana-mandiri-logo-mark-48.webp',
    mark: '/images/logo-adyuta-mark.svg',
    stackedLight: '/images/logo-adyuta-stacked-light.png',
    stackedDark: '/images/logo-adyuta-stacked-dark.png',
  },
} as const;

export const whatsappLink = (message?: string): string =>
  `https://wa.me/${site.whatsapp}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
