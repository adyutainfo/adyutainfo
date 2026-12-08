export function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace(/^#/, '');
  if (clean.length === 3) {
    return [
      parseInt(clean.substring(0, 1), 16) * 17,
      parseInt(clean.substring(1, 2), 16) * 17,
      parseInt(clean.substring(2, 3), 16) * 17,
    ];
  }
  if (clean.length === 6) {
    return [
      parseInt(clean.substring(0, 2), 16),
      parseInt(clean.substring(2, 4), 16),
      parseInt(clean.substring(4, 6), 16),
    ];
  }
  throw new Error(`Invalid hex color: ${hex}`);
}

export function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number): number => {
    const cc = c / 255;
    return cc <= 0.03928 ? cc / 12.92 : Math.pow((cc + 0.055) / 1.055, 2.4);
  };
  const [rLinear, gLinear, bLinear] = [r, g, b].map(toLinear);
  return 0.2126 * rLinear + 0.7152 * gLinear + 0.0722 * bLinear;
}

export function contrastRatio(fg: string, bg: string): number {
  const [rf, gf, bf] = parseHex(fg);
  const [rb, gb, bb] = parseHex(bg);
  const Lf = relativeLuminance([rf, gf, bf]);
  const Lb = relativeLuminance([rb, gb, bb]);
  // WCAG: (Lighter + 0.05) / (Darker + 0.05), always >= 1
  return Lf >= Lb ? (Lf + 0.05) / (Lb + 0.05) : (Lb + 0.05) / (Lf + 0.05);
}

export function wcagLevel(ratio: number): 'AA' | 'AA-large' | 'fail' {
  if (ratio >= 4.5) return 'AA';
  if (ratio >= 3) return 'AA-large';
  return 'fail';
}
