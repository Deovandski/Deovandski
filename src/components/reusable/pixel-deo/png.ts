/**
 * pixel-deo/png.ts: a grid of colours (or null, see-through) as a tiny PNG in a data: URL, worked out at build time. A
 * 96 x 62 scene is a KB or two, so it costs almost nothing, needs no image file and is saved with the page for offline
 * use. CSS scales it up with crisp, square pixels (image-rendering: pixelated).
 *
 *   const src = await png(scene('fire').base);
 */
import sharp from 'sharp';

export async function png(g: (string | null)[][]): Promise<string> {
  const [height, width] = [g.length, g[0].length];
  const buf = Buffer.alloc(width * height * 4);
  g.forEach((row, y) =>
    row.forEach((c, x) => {
      if (!c) return;
      const i = (y * width + x) * 4;
      buf[i] = parseInt(c.slice(1, 3), 16);
      buf[i + 1] = parseInt(c.slice(3, 5), 16);
      buf[i + 2] = parseInt(c.slice(5, 7), 16);
      buf[i + 3] = 255;
    }),
  );
  const out = await sharp(buf, { raw: { width, height, channels: 4 } }).png({ compressionLevel: 9, palette: true }).toBuffer();
  return `data:image/png;base64,${out.toString('base64')}`;
}
