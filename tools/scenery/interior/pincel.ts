/** Traços comuns aos pintores de móveis (moveis.ts e regionais.ts): caixa com tampo, pés, volume redondo e tela de aparelho. */
import { Tela, h } from '../arenas/nucleo';
import type { Tema, Ramp } from './tema';

export interface S { t: Tela; W: number; H: number; R: Tema['R']; q: number }
export type Pintor = (s: S) => void;

/** caixa com tampo (topo px) e frente sombreada */
export function bx(t: Tela, x: number, y: number, w: number, hh: number, r: Ramp, topo = 0) {
  t.ret(x, y, w, hh, r[2]);
  if (topo) { t.ret(x, y, w, topo, r[3]); t.hl(x, x + w - 1, y + topo, r[1]); }
  t.vl(x, y + topo, y + hh - 1, r[3]); t.vl(x + w - 1, y + topo, y + hh - 1, r[1]); t.hl(x, x + w - 1, y + hh - 1, r[0]);
}
export const pes = (t: Tela, xs: number[], y: number, a: number, r: Ramp) => { for (const x of xs) { t.ret(x, y, 2, a, r[1]); t.vl(x, y, y + a - 1, r[2]); } };
export const bola = (t: Tela, x: number, y: number, rx: number, ry: number, r: Ramp) => t.elipse(x, y, rx, ry, (_x, _y, nx, ny) => { const l = -ny * 0.8 - nx * 0.5; return nx * nx + ny * ny > 0.72 && l < 0 ? r[0] : l > 0.4 ? r[3] : l > -0.2 ? r[2] : r[1]; });
export const tela = (t: Tela, x: number, y: number, w: number, hh: number, r: Ramp, q: number) => { t.ret(x, y, w, hh, r[0]); for (let j = 1; j < hh - 1; j++) for (let i = 1; i < w - 1; i++) t.p(x + i, y + j, (j + q) % 3 === 0 ? r[2] : h(i, j, q) > 0.8 ? r[3] : r[1]); };
