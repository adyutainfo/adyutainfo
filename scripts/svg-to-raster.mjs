// Konversi SVG ke raster (PNG/WebP) menggunakan sharp
import { createCanvas, loadImage } from 'node:canvas';
import fs from 'node:fs';

export async function svgToRaster(svgPath, outPath, width, height) {
  const svgContent = fs.readFileSync(svgPath, 'utf8');
  // Parse SVG dan render ke canvas
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  
  // Background putih
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  
  // Load dan render SVG
  const img = await loadImage(Buffer.from(svgContent));
  ctx.drawImage(img, 0, 0, width, height);
  
  // Simpan sebagai PNG
  const pngBuffer = canvas.toBuffer('image/png');
  fs.writeFileSync(outPath, pngBuffer);
  
  console.log(`Converted ${svgPath} → ${outPath} (${width}x${height} PNG)`);
}
