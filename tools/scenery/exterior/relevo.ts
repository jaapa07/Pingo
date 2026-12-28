/**
 * Relevo e luz do chão (v2 do cenário): ruído suave, distâncias em pixels, manchas de sol e sombra, água rasa,
 * areia molhada e textura de rocha em placas. Tudo determinístico por posição, com tons derivados da paleta do bioma
 * (a troca de período é calculada cor a cor, então tons novos amanhecem e anoitecem sozinhos).
 */
import { ruido } from '../../pixel/tile';

/** cor intermediária (0 = a, 1 = b) */
export function misturar(a: number, b: number, t: number): number {
  const f = (d: number) => Math.round(((a >> d) & 255) + (((b >> d) & 255) - ((a >> d) & 255)) * t);
  return (f(16) << 16) | (f(8) << 8) | f(0);
}
/** ruído suave 0..1 com manchas de ~`esc` px */
export function macio(x: number, y: number, esc: number, s: number): number {
  const u = x / esc, v = y / esc, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
  const p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), n = (di: number, dj: number) => (ruido(i + di, j + dj, s) & 1023) / 1023;
  return (n(0, 0) * (1 - p) + n(1, 0) * p) * (1 - q) + (n(0, 1) * (1 - p) + n(1, 1) * p) * q;
}
/** distância (px, até 250) de cada pixel ao mais próximo em que `fonte` vale */
export function distancias(w: number, h: number, fonte: (i: number) => boolean): Uint8Array {
  const d = new Uint8Array(w * h).fill(250), D = 10, G = 14, t = new Uint16Array(w * h).fill(2500);
  for (let i = 0; i < t.length; i++) if (fonte(i)) t[i] = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; let m = t[i];
    if (x > 0) m = Math.min(m, t[i - 1] + D);
    if (y > 0) { m = Math.min(m, t[i - w] + D); if (x > 0) m = Math.min(m, t[i - w - 1] + G); if (x < w - 1) m = Math.min(m, t[i - w + 1] + G); }
    t[i] = m;
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x; let m = t[i];
    if (x < w - 1) m = Math.min(m, t[i + 1] + D);
    if (y < h - 1) { m = Math.min(m, t[i + w] + D); if (x > 0) m = Math.min(m, t[i + w - 1] + G); if (x < w - 1) m = Math.min(m, t[i + w + 1] + G); }
    t[i] = m; d[i] = Math.min(250, Math.round(m / 10));
  }
  return d;
}
/** placas de rocha: qual placa é, e quão perto da fenda está o pixel */
export function placa(gx: number, gy: number): { id: number; fenda: number } {
  const cx = 19, cy = 15, i = Math.floor(gx / cx), j = Math.floor(gy / cy); let a = 1e9, b = 1e9, id = 0;
  for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
    const h = ruido(i + di, j + dj, 71), px = (i + di + 0.15 + ((h & 255) / 255) * 0.7) * cx, py = (j + dj + 0.15 + (((h >> 8) & 255) / 255) * 0.7) * cy;
    const d = Math.hypot((gx - px) * 0.86, gy - py);
    if (d < a) { b = a; a = d; id = h >>> 16; } else if (d < b) b = d;
  }
  return { id, fenda: b - a };
}
