/**
 * Móveis e enfeites REGIONAIS dos Postos e Vendas (mesmos nomes de src/data/catalogo-interiores.ts, bloco "regional").
 * As cores vêm das rampas do tema (estilos.ts); `R.tecido` é a cor de identidade do serviço.
 */
import { Tela, VAZIO, h, type Cor } from '../arenas/nucleo';
import { capim } from '../arenas/pecas';
import type { Ramp } from './tema';
import { chamaPx } from './tiles';
import { bx, pes, bola, type S, type Pintor } from './pincel';

const PRETO: Cor = 0x181420, BRANCO: Cor = 0xffffff;
const VERM: Ramp = [0x7c1c2c, 0xb8343c, 0xe45c50, 0xfcb09c];
const FOLHA = ['...aa', '.aaaa', 'aabaa', 'aba a', 'b....'];
/** folha do Posto (o mesmo desenho da placa da fachada) */
const folha = (t: Tela, x: number, y: number, c: Cor, veio: Cor) => t.carimbo(x, y, FOLHA, { a: c, b: veio });
/** folha larga em arco: nasce em (x, y), abre para (dx, −alt) */
function palma(t: Tela, x: number, y: number, dx: number, alt: number, larg: number, r: Ramp) {
  const n = Math.max(Math.abs(dx), alt) + 2;
  for (let i = 0; i <= n; i++) { const k = i / n, cx = x + dx * k, cy = y - alt * Math.sin(k * Math.PI * 0.62) / Math.sin(Math.PI * 0.62), w = Math.sin(Math.min(1, k * 1.05) * Math.PI) * larg; for (let j = -w; j <= w; j++) t.p(cx, cy + j, Math.abs(j) < 0.6 ? r[3] : j < 0 ? r[2] : r[1]); }
}
/** pote de vidro ou barro numa prateleira */
const pote = (t: Tela, x: number, y: number, r: Ramp, tampa: Cor) => { t.ret(x, y, 4, 5, r[2]); t.vl(x, y, y + 4, r[3]); t.vl(x + 3, y, y + 4, r[1]); t.hl(x, x + 3, y - 1, tampa); };
/** caixilho de prateleiras com fundo escuro; devolve os y das tábuas */
function caixilho(s: S, w: number, ys: number[]) { const { t, R } = s; bx(t, 1, 2, w, 29, R.madeira, 2); for (const y of ys) { t.ret(3, y, w - 4, 7, R.teto[1]); t.hl(3, w - 2, y + 7, R.madeira[3]); } }

export const MOVEIS_REGIONAIS: Record<string, Pintor> = {
  /* ------------------------------ serviços ------------------------------ */
  'balcao-posto'({ t, R, W }) {
    bx(t, 0, 1, W, 15, R.tecido, 7); t.ret(0, 1, W, 6, R.claro[2]); t.hl(0, W - 1, 1, R.claro[3]); t.hl(0, W - 1, 7, R.tecido[0]);
    t.hl(1, W - 2, 9, R.tecido[3]); t.hl(1, W - 2, 14, R.madeira[1]);
    t.elipse(W / 2, 11, 4, 3.6, R.claro[3]); folha(t, W / 2 - 2, 9, R.tecido[1], R.tecido[0]);
    t.ret(W - 12, 3, 6, 3, R.claro[3]); t.hl(W - 12, W - 7, 5, R.claro[0]); t.p(W - 5, 3, R.madeira[1]); t.p(W - 4, 2, R.madeira[1]);
    t.elipse(7, 4, 3, 1.5, R.metal[2]); t.p(7, 2, R.metal[3]); t.p(6, 3, R.metal[3]);
  },
  'balcao-venda'({ t, R, W }) {
    bx(t, 0, 1, W, 15, R.madeira, 7); t.hl(0, W - 1, 1, R.claro[2]);
    for (let x = 0; x < W; x++) { const cor = Math.floor(x / 4) % 2 === 0; for (let y = 8; y < 12; y++) if (y < 11 || x % 4 !== 0) t.p(x, y, cor ? R.tecido[y < 9 ? 3 : 2] : R.claro[y < 9 ? 3 : 2]); }
    // balança de dois pratos, vidro de balas e caderno do fiado
    t.ret(5, 5, 6, 2, R.metal[1]); t.vl(8, 0, 5, R.metal[2]); t.hl(4, 12, 1, R.metal[3]); t.hl(3, 5, 3, R.luz[1]); t.hl(11, 13, 3, R.luz[1]);
    t.ret(W - 9, 1, 5, 5, R.agua[3]); t.hl(W - 9, W - 5, 0, VERM[1]); t.p(W - 8, 3, VERM[2]); t.p(W - 6, 4, R.planta[2]); t.p(W - 7, 2, R.luz[1]);
    t.ret(20, 3, 7, 3, R.claro[3]); t.vl(23, 3, 5, R.claro[1]); t.hl(20, 26, 5, R.claro[1]);
  },
  'prateleira-cestos'(s) {
    const { t, R } = s; caixilho(s, 30, [5, 14, 23]);
    for (let i = 0; i < 4; i++) { const x = 4 + i * 6; pote(t, x, 7, [R.barro, R.tecido, R.planta, R.luz][i], R.claro[2]); }
    for (let i = 0; i < 3; i++) { const x = 4 + i * 8; for (let y = 17; y < 21; y++) for (let k = 0; k < 7; k++) t.p(x + k, y, (k + y) % 2 ? R.piso2[2] : R.piso2[1]); t.hl(x, x + 6, 17, R.piso2[3]); for (let k = 1; k < 6; k += 2) t.p(x + k, 16, [VERM[2], R.luz[1], R.planta[3]][i]); }
    for (let i = 0; i < 5; i++) { const x = 3 + i * 5; t.ret(x, 26, 4, 4, [R.claro, R.tecido, R.barro, R.claro, R.tapete][i][2]); t.hl(x, x + 3, 26, [R.claro, R.tecido, R.barro, R.claro, R.tapete][i][3]); t.p(x + 1, 28, R.madeira[1]); }
  },
  banca({ t, R }) {
    bx(t, 1, 5, 30, 10, R.madeira, 1); for (let x = 1; x < 31; x += 10) t.vl(x, 5, 14, R.madeira[0]);
    const f: Ramp[] = [VERM, R.luz, R.planta];
    f.forEach((r, i) => { for (let j = 0; j < 2; j++) for (let k = 0; k < 4; k++) bola(t, 3 + i * 10 + k * 2 + (j % 2), 5 - j * 2, 1.5, 1.6, r === R.luz ? [R.luz[0], R.luz[0], R.luz[1], R.luz[2]] : r); });
    for (let i = 0; i < 3; i++) { t.ret(4 + i * 10, 10, 5, 3, R.claro[3]); t.hl(5 + i * 10, 7 + i * 10, 11, R.madeira[1]); }
  },
  /* ------------------------------ assentos ------------------------------ */
  'banco-almofada'({ t, R }) { bx(t, 1, 1, 30, 7, R.madeira, 1); for (let x = 5; x < 30; x += 5) t.vl(x, 3, 6, R.madeira[1]); bx(t, 1, 8, 30, 5, R.tapete, 2); t.vl(16, 8, 12, R.tapete[1]); for (const x of [7, 24]) t.p(x, 10, R.tapete[3]); pes(t, [2, 15, 28], 13, 2, R.madeira); },
  'banco-tora'({ t, R }) { t.ret(3, 6, 27, 7, R.madeira[2]); t.hl(3, 29, 5, R.madeira[3]); t.hl(3, 29, 6, R.madeira[3]); t.hl(3, 29, 12, R.madeira[0]); for (let x = 6; x < 26; x += 4) t.hl(x, x + 2, 9 + (x % 3), R.madeira[1]); t.elipse(29, 9, 2, 4, R.madeira[3]); t.elipse(29, 9, 1, 2, R.madeira[1]); for (const x of [6, 22]) { t.ret(x, 13, 4, 2, R.madeira[1]); } t.ret(12, 4, 7, 2, R.planta[2]); t.p(13, 3, R.planta[3]); t.p(16, 3, R.planta[3]); },
  /* ------------------------------ tapetes ------------------------------ */
  'tapete-folha'({ t, R, W, H }) {
    const r = R.tecido; t.elipse(W / 2 - 0.5, H / 2, W / 2 - 1, H / 2 - 1, (_x, _y, nx, ny) => { const d = nx * nx + ny * ny; return d > 0.9 ? r[0] : d > 0.78 ? r[3] : d > 0.7 ? r[1] : r[2]; });
    for (let y = 7; y < 26; y++) for (let x = 6; x < 27; x++) { const u = (x - 16 + (16 - y)) / 1.414, v = (x - 16 - (16 - y)) / 1.414; if (Math.abs(u) < 9 && Math.abs(v) < 4.2 * Math.sqrt(1 - (u / 9) ** 2)) t.p(x, y, Math.abs(v) < 0.6 || (Math.abs(v) + u + 20) % 4 < 0.7 ? r[1] : R.claro[3]); }
    t.linha(8, 25, 11, 22, r[1]);
  },
  'tapete-palha'({ t, R, W, H }) { const r = R.piso2; t.elipse(W / 2 - 0.5, H / 2, W / 2 - 1, H / 2 - 2, (_x, _y, nx, ny) => { const d = Math.sqrt(nx * nx + ny * ny); return d > 0.93 ? r[1] : Math.floor(d * 8) % 2 ? r[2] : (_x + _y) % 3 ? r[3] : r[2]; }); },
  'tapete-la'({ t, R, W, H }) {
    const r = R.tapete; t.ret(1, 2, W - 2, H - 4, r[1]); t.ret(3, 4, W - 6, H - 8, r[2]);
    for (let x = 1; x < W - 1; x += 2) { t.p(x, 1, r[3]); t.p(x, H - 2, r[3]); }
    for (let x = 4; x < W - 4; x++) for (const y0 of [6, H - 10]) { const k = Math.abs(((x - 4) % 6) - 3); t.p(x, y0 + k, r[0]); }
    for (let c = 0; c < W / 16; c++) for (let j = -4; j <= 4; j++) for (let i = -(4 - Math.abs(j)); i <= 4 - Math.abs(j); i++) t.p(c * 16 + 8 + i, H / 2 + j, Math.abs(i) + Math.abs(j) > 2 ? r[1] : r[3]);
  },
  'tapete-couro'({ t, R, W, H }) { const c = R.claro, b = R.madeira; for (let y = 2; y < H - 1; y++) for (let x = 0; x < W; x++) { const nx = (x - W / 2 + 0.5) / (W / 2), ny = (y - H / 2) / (H / 2 - 1), r = 0.72 + 0.26 * Math.abs(Math.cos(Math.atan2(ny, nx) * 2)) * (Math.abs(nx) > 0.3 ? 1 : 0.4); if (Math.hypot(nx, ny * 0.95) < r) { const m = h(Math.floor((x + (y >> 2)) / 6), Math.floor((y + (x >> 3)) / 6), 4) < 0.42; t.p(x, y, Math.hypot(nx, ny) > r - 0.09 ? c[1] : m ? b[1] : c[2]); } } },
  'tapete-chita'({ t, R, W, H }) {
    const r = R.tecido; t.ret(1, 2, W - 2, H - 4, r[1]); t.ret(2, 3, W - 4, H - 6, r[0]); t.ret(3, 4, W - 6, H - 8, r[1]);
    for (let x = 1; x < W - 1; x += 2) { t.p(x, 1, R.claro[2]); t.p(x, H - 2, R.claro[2]); }
    for (let j = 0; j < 2; j++) for (let i = 0; i < W / 12 - 1; i++) { const x = 9 + i * 12 + j * 5, y = 11 + j * 10; if (x > W - 7) continue; t.carimbo(x - 4, y - 2, ['v.....v', '.vv.vv.'], { v: R.planta[2] }); for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) t.elipse(x + dx, y + dy, 1.5, 1.5, (i + j) % 2 ? R.claro[3] : r[3]); t.p(x, y, R.luz[1]); }
  },
  /* ------------------------------ parede ------------------------------ */
  bandeirinhas({ t, R }) { const cs = [VERM[2], R.luz[1], R.planta[2], R.agua[2]]; for (let x = 0; x < 16; x++) { const y = 1 + Math.round(Math.sin((x / 15) * Math.PI) * 2); t.p(x, y, R.teto[1]); } for (let i = 0; i < 4; i++) { const x = i * 4, y = 2 + (i === 1 || i === 2 ? 2 : 1); t.ret(x, y, 3, 4, cs[i]); t.p(x, y + 4, cs[i]); t.p(x + 2, y + 4, cs[i]); } },
  'lampiao-parede'({ t, R }) { t.ret(7, 0, 2, 2, R.metal[1]); t.hl(8, 12, 1, R.metal[1]); t.carimbo(5, 2, ['..mm..', '.mmmm.', 'mlllhm', 'mlhhlm', 'mlhhlm', 'mllllm', 'mmmmmm', '.mmmm.'], { m: R.metal[1], l: R.luz[1], h: R.luz[3] }); },
  boia({ t }) { t.elipse(8, 7, 6, 6, (x, y, nx, ny) => { const d = nx * nx + ny * ny; if (d < 0.26) return VAZIO; const a = Math.floor(((Math.atan2(ny, nx) + Math.PI + 0.4) / (Math.PI * 2)) * 8) % 2; return a ? VERM[d > 0.8 && ny > 0 ? 1 : 2] : ny > 0.4 ? 0xd4dce4 : BRANCO; }); },
  remos({ t, R }) { for (const s of [1, -1]) { t.linha(8 - 5 * s, 13, 8 + 5 * s, 2, R.madeira[s > 0 ? 3 : 2], 1); t.elipse(8 + 5 * s, 3, 1.8, 2.6, s > 0 ? R.tecido[1] : VERM[2]); t.p(8 - 5 * s, 13, R.madeira[0]); } },
  berrante({ t, R }) { for (let i = 0; i <= 26; i++) { const k = i / 26, a = Math.PI * (1.02 - k * 0.92), w = 0.6 + k * 2.3, cx = 7 + Math.cos(a) * 5.6, cy = 4 + Math.sin(a) * 6; for (let j = -w; j <= w; j += 0.5) t.p(cx + Math.cos(a) * j, cy + Math.sin(a) * j, k < 0.12 ? R.luz[1] : k > 0.9 ? 0x4c2c20 : j > w * 0.45 ? 0xb89878 : j < -w * 0.3 ? 0xfff8e4 : k > 0.55 && k < 0.7 ? 0x8c5c3c : 0xe8d4b0); } t.linha(2, 3, 7, 0, VERM[1]); t.linha(7, 0, 12, 3, VERM[1]); },
  'chapeu-couro'({ t, R }) { t.elipse(8, 9, 7, 2.6, R.madeira[1]); t.elipse(8, 8.3, 6.5, 2, R.madeira[2]); t.elipse(8, 5.5, 3.6, 3.6, R.madeira[2]); t.elipse(7, 4.5, 2, 2, R.madeira[3]); t.hl(5, 11, 8, VERM[1]); t.p(8, 8, R.luz[1]); t.vl(4, 11, 13, R.madeira[1]); t.vl(12, 11, 13, R.madeira[1]); },
  ferramentas({ t, R }) { bx(t, 1, 1, 14, 12, R.madeira); t.vl(4, 5, 11, R.madeira[0]); t.ret(3, 3, 4, 2, R.metal[3]); t.hl(3, 6, 5, R.metal[1]); t.vl(8, 4, 11, R.metal[2]); t.ret(7, 2, 1, 3, R.metal[3]); t.ret(9, 2, 1, 3, R.metal[3]); t.linha(11, 3, 13, 3, VERM[2]); t.vl(12, 4, 10, R.metal[3]); t.vl(11, 4, 9, VERM[1]); },
  'engrenagem-parede'({ t, R }) { const roda = (cx: number, cy: number, raio: number, r: Ramp) => t.elipse(cx, cy, raio, raio, (x, y) => { const d = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx); if (d > raio - 1.4 && Math.floor(((a + 7) / (Math.PI * 2)) * 16) % 2) return VAZIO; return d < raio * 0.28 ? R.teto[0] : d < raio * 0.5 ? r[1] : x + y < cx + cy ? r[3] : r[2]; }); roda(6, 6, 5.6, R.metal); roda(12, 11, 3.6, R.luz.map((_, i) => [0x7c5414, 0xb87c1c, 0xe0a82c, 0xf8d868][i])); },
  cano({ t, R, q }) { t.ret(0, 4, 16, 4, R.metal[2]); t.hl(0, 15, 4, R.metal[3]); t.hl(0, 15, 7, R.metal[0]); for (const x of [2, 13]) { t.ret(x, 3, 2, 6, R.metal[1]); t.hl(x, x + 1, 3, R.metal[3]); } t.elipse(8, 6, 3.6, 3.6, (x, y, nx, ny) => { const d = nx * nx + ny * ny; return d > 0.6 ? VERM[2] : d < 0.12 ? R.luz[1] : Math.abs(nx) < 0.2 || Math.abs(ny) < 0.2 ? VERM[1] : VAZIO; }); if (q > 0) { t.p(13 + (q % 2), 2 - q + 1, BRANCO); t.p(14, 2, R.claro[2]); } },
  'cipo-parede'({ t, R }) { for (const [x0, a] of [[1, 9], [4, 13], [8, 7], [11, 12], [14, 10]]) for (let y = 0; y < a; y++) { const x = x0 + Math.round(Math.sin((y + x0) / 2.5)); t.p(x, y, R.planta[1]); if (y % 2) { t.p(x + 1, y, R.planta[2]); t.p(x - 1, y, R.planta[y % 4 === 1 ? 3 : 2]); } } t.p(5, 9, R.tapete[3]); t.p(12, 8, R.tapete[3]); t.hl(0, 15, 0, R.planta[1]); },
  ervas({ t, R }) { t.hl(0, 15, 2, R.madeira[1]); t.hl(0, 15, 1, R.madeira[3]); for (const [x, r, a] of [[3, R.planta, 9], [8, R.tapete, 8], [13, R.luz, 9]] as [number, Ramp, number][]) { t.vl(x, 3, 5, R.madeira[1]); for (let j = 0; j < a; j++) { const w = Math.min(2, 0.5 + j * 0.35); for (let i = -w; i <= w; i++) t.p(x + i, 5 + j, (i + j) % 2 ? r[1] : r[2]); } t.hl(x - 1, x + 1, 5, VERM[1]); } },
  'mapa-estelar'({ t, R }) { t.ret(1, 2, 14, 11, 0x1c1c54); t.hl(1, 14, 1, R.luz[1]); t.hl(1, 14, 13, R.luz[0]); t.vl(0, 1, 13, R.luz[0]); t.vl(15, 1, 13, R.luz[0]); t.linha(3, 10, 6, 5, 0x6c70c8); t.linha(6, 5, 10, 7, 0x6c70c8); t.linha(10, 7, 12, 4, 0x6c70c8); for (const [x, y] of [[3, 10], [6, 5], [10, 7], [12, 4]]) t.p(x, y, 0xfffce0); t.p(8, 11, 0xb8bcf0); t.p(4, 4, 0xb8bcf0); t.elipse(12, 10, 1.5, 1.5, R.luz[2]); },
  'casaco'({ t, R }) { t.hl(3, 13, 1, R.madeira[1]); t.p(8, 2, R.metal[3]); const r = R.tapete; t.ret(4, 3, 9, 9, r[1]); t.ret(5, 3, 7, 8, r[1]); t.vl(3, 4, 9, r[1]); t.vl(13, 4, 9, r[0]); t.ret(6, 2, 5, 3, R.claro[3]); t.vl(8, 5, 12, R.claro[2]); t.hl(4, 12, 12, R.claro[3]); t.p(7, 7, R.luz[1]); t.p(7, 9, R.luz[1]); t.hl(3, 4, 10, R.claro[3]); t.hl(12, 13, 10, R.claro[3]); },
  'janela-neve'({ t, R }) { bx(t, 2, 2, 12, 11, R.madeira); t.ret(3, 3, 10, 9, 0x6c8cc4); t.ret(3, 3, 10, 3, 0x4c6ca8); t.ret(3, 9, 10, 3, 0xe8f0ff); t.elipse(5, 9, 2, 1.6, 0xe8f0ff); t.carimbo(9, 5, ['.a.', 'aaa', '.a.', 'aaa'], { a: 0x2c5c54 }); t.vl(8, 3, 11, R.madeira[2]); t.hl(3, 12, 7, R.madeira[2]); for (const [x, y] of [[4, 4], [11, 4], [6, 6]]) t.p(x, y, BRANCO); t.hl(1, 14, 13, 0xe8f0ff); t.hl(2, 6, 12, 0xe8f0ff); },
  escotilha({ t, R }) { t.elipse(8, 7, 6, 6, (x, y, nx, ny) => { const d = nx * nx + ny * ny; return d > 0.62 ? (nx + ny < 0 ? 0xf8d868 : 0xb87c1c) : y > 8 ? R.agua[1] : y === 8 ? R.agua[3] : 0xa8e0f4; }); for (const [x, y] of [[8, 1], [8, 13], [2, 7], [14, 7]]) t.p(x, y, 0x7c5414); t.p(6, 4, BRANCO); t.p(5, 5, BRANCO); t.carimbo(8, 6, ['.a.', 'aaa'], { a: VERM[2] }); },
  vitral({ t, R }) { const r = R.tecido; for (let y = 1; y < 14; y++) for (let x = 3; x < 13; x++) { const arco = y < 5 && Math.hypot(x - 7.5, y - 5.5) > 5.2; if (arco) continue; const b = x === 3 || x === 12 || y === 13 || Math.hypot(x - 7.5, y - 5.5) > 4.4 && y < 5; t.p(x, y, b ? R.madeira[1] : (x + y) % 5 === 0 ? r[0] : [r[2], R.luz[2], r[3]][Math.floor((x + y * 2) / 5) % 3]); } folha(t, 5, 5, BRANCO, r[1]); },
  picaretas({ t, R }) { for (const s of [1, -1]) { t.linha(8 - 5 * s, 13, 8 + 4 * s, 3, R.madeira[s > 0 ? 3 : 2], 1); for (let i = -4; i <= 4; i++) t.p(8 + 4 * s + i * 0.8, 3 + (i * i) / 6 + i * 0.4 * s, R.metal[i < 0 ? 3 : 2]); } t.carimbo(6, 6, ['.aa.', 'abba', '.aa.'], { a: R.perigo[2], b: R.perigo[3] }); },
  trancas({ t, R }) { t.linha(1, 2, 15, 2, R.madeira[1]); for (const [x, r] of [[4, R.luz], [8, VERM], [12, R.claro]] as [number, Ramp][]) for (let y = 3; y < 13; y++) { const o = Math.floor(y / 2) % 2; t.p(x - 1 + o, y, r[2]); t.p(x + o, y, r[1]); if (y > 9) t.p(x - 1, y, r[1]); } },
  /* ------------------------------ peças altas (1 ou 2 tiles + parte alta) ------------------------------ */
  aquario({ t, R, q }) {
    bx(t, 1, 20, 30, 11, R.madeira, 2); t.vl(16, 23, 29, R.madeira[0]); t.p(14, 26, R.luz[1]); t.p(18, 26, R.luz[1]);
    t.ret(1, 4, 30, 16, R.metal[1]); t.hl(1, 30, 4, R.metal[3]); t.ret(2, 6, 28, 13, R.agua[1]); t.ret(2, 6, 28, 2, R.agua[3]); t.ret(2, 8, 28, 5, R.agua[2]); t.ret(2, 17, 28, 2, 0xe4c890);
    capim(t, 6, 17, 3, 7, R.planta, 2); capim(t, 26, 17, 3, 9, R.planta, 5); t.carimbo(12, 13, ['.a.a', 'aaa.', '.aaa', '.aa.'], { a: 0xf06c84 });
    const px = (x: number, y: number, c: Cor, d: boolean) => t.carimbo(x, y, ['.aa.a', 'aaaaa', '.aa.a'], { a: c }, d);
    px(8 + q, 9, R.luz[1], true); px(20 - q, 13, 0xfc8c4c, false); for (const [x, y] of [[17, 14], [24, 11]]) t.p(x, y - q * 2 + 2, R.agua[3]);
  },
  'canoa-prateleira'({ t, R }) { for (let y = 1; y < 31; y++) { const k = (y - 1) / 29, w = Math.min(7, 1.5 + Math.sqrt(k) * 8); for (let i = -w; i <= w; i++) t.p(8 + i, y, Math.abs(i) > w - 1.3 ? (i < 0 ? R.tecido[3] : R.tecido[1]) : R.madeira[1]); } for (const y of [13, 21, 29]) t.hl(2, 14, y, R.madeira[3]); pote(t, 4, 8, R.barro, R.claro[2]); pote(t, 9, 8, R.agua, R.claro[2]); pote(t, 3, 16, R.luz, VERM[1]); bola(t, 11, 18, 2, 2.4, VERM); pote(t, 9, 24, R.planta, R.claro[2]); bola(t, 5, 26, 2, 2.4, R.luz); },
  covo({ t, R }) { t.elipse(8, 10, 7, 5, (x, y, nx, ny) => (nx * nx + ny * ny > 0.76 ? R.madeira[ny < 0 ? 3 : 1] : (x + y) % 3 === 0 || (x - y + 30) % 3 === 0 ? R.madeira[2] : R.teto[1])); t.vl(8, 5, 15, R.madeira[2]); t.elipse(8, 11, 2, 2, R.teto[0]); bola(t, 13, 3, 2, 2, VERM); t.linha(12, 5, 9, 6, R.claro[1]); t.carimbo(4, 10, ['a.a', '.a.'], { a: VERM[2] }); },
  bananeira({ t, R }) { bx(t, 4, 23, 8, 8, R.barro, 2); t.ret(7, 13, 2, 10, R.planta[1]); for (const [dx, a] of [[-7, 9], [7, 10], [-5, 13], [6, 14], [0, 13]]) palma(t, 8, 16, dx, a, 1.9, R.planta); },
  bromelia({ t, R }) { bx(t, 4, 10, 8, 5, R.madeira, 1); for (const dx of [-7, -4, 4, 7]) palma(t, 8, 11, dx, 5, 0.9, R.planta); t.carimbo(6, 2, ['..a..', '.aba.', 'aabaa', '.aba.', '..a..'], { a: R.tapete[2], b: R.tapete[3] }); },
  aquecedor({ t, R, q }) { t.ret(6, 0, 4, 12, R.metal[1]); t.vl(6, 0, 11, R.metal[3]); t.hl(5, 10, 6, R.metal[0]); bx(t, 2, 11, 12, 4, R.metal, 2); for (let j = 0; j < 12; j++) { const w = 5 + Math.sin((j / 11) * Math.PI) * 1.6; for (let i = -w; i <= w; i++) t.p(8 + i, 15 + j, i < -w * 0.5 ? R.metal[2] : i > w * 0.5 ? R.metal[0] : R.metal[1]); } t.ret(4, 18, 8, 6, PRETO); chamaPx(t, 8, 23, 5, R.luz, q); for (const x of [5, 7, 9, 11]) t.vl(x, 18, 23, R.metal[0]); pes(t, [3, 11], 27, 4, R.metal); t.ret(4, 8, 5, 3, VERM[2]); t.p(9, 8, VERM[1]); t.p(5, 6 - (q % 2), BRANCO); },
  queijos(s) { const { t, R } = s; caixilho(s, 14, [5, 14, 23]); for (const y of [5, 14, 23]) for (const x of [6, 11]) { t.elipse(x, y + 4.5, 2.5, 2, R.luz[1]); t.hl(x - 2, x + 2, y + 3, R.luz[2]); t.hl(x - 2, x + 2, y + 6, R.luz[0]); } t.ret(9, 16, 4, 5, VERM[1]); t.ret(10, 17, 2, 2, R.claro[3]); },
  bancada({ t, R }) { pes(t, [2, 28], 26, 5, R.madeira); bx(t, 1, 17, 30, 10, R.madeira, 5); t.hl(1, 30, 23, R.metal[1]); t.ret(4, 12, 7, 5, R.metal[1]); t.ret(3, 11, 9, 2, R.metal[3]); t.ret(12, 13, 3, 1, R.metal[2]); t.vl(15, 11, 15, R.metal[3]); bx(t, 19, 11, 10, 6, VERM, 2); t.hl(22, 25, 9, R.metal[2]); t.vl(22, 9, 10, R.metal[2]); t.vl(25, 9, 10, R.metal[2]); t.ret(23, 14, 2, 1, R.metal[3]); t.ret(5, 24, 5, 2, R.metal[1]); t.ret(12, 24, 6, 2, R.madeira[1]); t.elipse(24, 27, 3, 3, (x, y, nx, ny) => (nx * nx + ny * ny > 0.4 ? 0x34303c : R.metal[2])); },
  sela({ t, R }) { pes(t, [3, 11], 10, 5, R.madeira); t.hl(2, 13, 9, R.madeira[3]); t.elipse(8, 6, 6, 4, VERM[1]); t.elipse(8, 5, 5, 3, R.madeira[2]); t.elipse(7, 4, 3, 1.6, R.madeira[3]); t.ret(2, 1, 2, 4, R.madeira[1]); t.p(2, 1, R.luz[1]); t.linha(10, 8, 11, 12, R.madeira[0]); t.ret(10, 12, 3, 2, R.metal[3]); },
  feno({ t, R }) { const r = [0x9c6c1c, 0xcc9c30, 0xecc850, 0xfcec98]; bx(t, 1, 3, 14, 12, r, 4); for (let y = 4; y < 14; y++) for (let x = 2; x < 14; x++) if ((x * 5 + y * 3) % 7 === 0) t.p(x, y, y < 7 ? r[2] : r[1]); for (const x of [4, 11]) t.vl(x, 3, 14, R.madeira[1]); },
  lenha({ t, R }) { for (const [x, y] of [[4, 12], [9, 12], [13, 12], [6, 8], [11, 8], [8, 4]]) { t.elipse(x, y, 2.6, 2.4, R.madeira[1]); t.elipse(x, y, 1.7, 1.6, R.madeira[3]); t.p(x, y, R.madeira[1]); } },
  cristais({ t, R }) { bx(t, 2, 24, 12, 7, R.madeira, 2); const c = R.perigo; for (const [x, b, a, i, r] of [[8, 25, 18, 0, c], [4, 25, 10, -2, R.agua], [12, 25, 11, 2, c]] as [number, number, number, number, Ramp][]) for (let j = 0; j < a; j++) { const k = j / a, w = k > 0.75 ? (1 - k) * 10 : 2.6, cx = x + i * k; for (let u = -w; u <= w; u++) t.p(cx + u, b - j, u < -0.8 ? r[3] : u < 1 ? r[2] : r[1]); } t.p(7, 11, BRANCO); t.p(4, 18, BRANCO); },
  geodo({ t, R }) { t.elipse(8, 9, 7, 6, R.madeira[1]); t.elipse(8, 8, 6, 4.6, R.claro[2]); t.elipse(8, 8.5, 4.6, 3.4, (x, y) => R.perigo[1 + Math.floor(h(x, y, 3) * 3)]); t.p(6, 7, BRANCO); t.p(10, 9, BRANCO); },
  'cacto-vaso'({ t, R }) { bx(t, 4, 24, 8, 7, R.barro, 2); const p = R.planta; const tubo = (x: number, y0: number, y1: number) => { t.vl(x - 1, y0 + 1, y1, p[2]); t.vl(x, y0, y1, p[3]); t.vl(x + 1, y0, y1, p[2]); t.vl(x + 2, y0 + 1, y1, p[1]); }; tubo(7, 8, 23); tubo(2, 13, 18); t.ret(3, 17, 4, 3, p[2]); t.hl(3, 6, 19, p[1]); tubo(12, 11, 16); t.ret(10, 15, 4, 3, p[1]); t.carimbo(6, 5, ['a.a', 'aba', '.a.'], { a: 0xf06c94, b: 0xfff08c }); for (let y = 11; y < 22; y += 3) t.p(7, y, BRANCO); },
  'forno-barro'({ t, R, q }) { t.ret(2, 22, 28, 9, R.metal[1]); for (let y = 22; y < 31; y += 4) t.hl(2, 29, y, R.metal[0]); t.hl(2, 29, 22, R.metal[3]); bola(t, 15.5, 15, 13, 11, R.barro); t.ret(2, 23, 28, 2, R.metal[2]); t.elipse(15.5, 20, 6, 5.5, (_x, y) => (y > 22 ? VAZIO : PRETO)); chamaPx(t, 13, 22, 5, R.luz, q); chamaPx(t, 18, 22, 6, R.luz, q + 1); t.ret(23, 0, 4, 9, R.barro[1]); t.vl(23, 0, 8, R.barro[3]); t.hl(22, 27, 0, R.barro[0]); },
  cogumelos({ t, R }) { t.ret(2, 11, 12, 4, R.madeira[1]); t.hl(2, 13, 11, R.madeira[3]); const cog = (x: number, y: number, a: number, w: number, r: Ramp) => { t.vl(x, y, y + a, R.claro[2]); t.vl(x + 1, y, y + a, R.claro[1]); t.elipse(x + 0.5, y, w, w * 0.65, (_x, _y, nx, ny) => (ny > 0.35 ? r[0] : nx < -0.2 ? r[3] : r[2])); t.p(x + 1, y - 1, R.claro[3]); }; cog(5, 5, 5, 3.6, R.perigo); cog(11, 7, 3, 2.8, R.tecido); cog(8, 9, 1, 1.8, R.perigo); },
  caldeirao({ t, R, q }) { chamaPx(t, 5, 30, 4, R.luz, q); chamaPx(t, 11, 30, 4, R.luz, q + 1); bola(t, 8, 21, 6.5, 7, [0x181824, 0x30303c, 0x4c4c5c, 0x747488]); t.elipse(8, 15.5, 6, 2, 0x4c4c5c); t.elipse(8, 15.5, 5, 1.4, R.tecido[1]); t.p(5 + q, 15, R.tecido[3]); t.p(10 - (q % 2), 15, R.tecido[2]); for (const [x, y] of [[6, 10], [10, 7], [8, 4]]) t.elipse(x + (q % 2), y - q + 2, 1.6 - y * 0.03, 1.4, q % 2 ? R.tecido[2] : R.tecido[3]); },
  frascos(s) { const { t, R, q } = s; caixilho(s, 14, [5, 14, 23]); const cs = [R.perigo, R.tecido, R.agua, R.luz, VERM, R.planta]; [5, 14, 23].forEach((y, j) => [4, 9].forEach((x, i) => { const r = cs[(j * 2 + i) % 6]; t.ret(x, y + 3, 4, 4, r[2]); t.hl(x, x + 3, y + 3, r[3]); t.ret(x + 1, y + 1, 2, 2, R.agua[3]); t.p(x + 1, y, R.madeira[2]); t.p(x + 2, y, R.madeira[2]); if ((q + i + j) % 4 === 0) t.p(x + 1, y + 5, BRANCO); })); },
  telescopio({ t, R }) { t.linha(8, 18, 3, 30, R.madeira[1], 2); t.linha(8, 18, 13, 30, R.madeira[2], 2); t.linha(8, 18, 8, 28, R.madeira[0]); t.linha(3, 19, 13, 7, R.metal[1], 4); t.linha(3, 18, 12, 7, R.metal[2], 3); t.linha(3, 17, 12, 6, R.metal[3], 1); t.linha(12, 5, 15, 8, R.metal[1], 2); t.p(14, 5, R.agua[3]); t.ret(7, 16, 3, 3, R.metal[0]); },
  globo({ t, R }) { pes(t, [4, 10], 26, 5, R.madeira); t.hl(3, 12, 25, R.madeira[3]); t.vl(8, 21, 25, R.metal[1]); t.elipse(8, 13, 7, 7.5, (x, y, nx, ny) => (nx * nx + ny * ny > 0.8 ? R.metal[nx + ny < 0 ? 3 : 1] : VAZIO)); bola(t, 8, 13, 5, 5.5, [0x1c1c54, 0x2c3080, 0x4850b0, 0x7c88dc]); for (const [x, y] of [[6, 11], [9, 14], [10, 10], [7, 16]]) t.p(x, y, 0xfffce0); t.hl(3, 13, 14, R.metal[2]); },
  trofeus(s) { const { t, R } = s; bx(t, 1, 2, 30, 29, R.madeira, 2); t.ret(3, 5, 26, 16, 0x34305c); t.hl(3, 28, 13, R.madeira[3]); t.linha(4, 11, 9, 6, 0x5c5890); for (const [x, y, r] of [[5, 7, R.luz], [13, 7, R.claro], [21, 7, R.barro], [9, 15, R.luz], [18, 15, R.luz]] as [number, number, Ramp][]) { t.carimbo(x, y, ['abbbc', '.bbc.', '..b..', '.bcc.'], { a: r[3], b: r[1], c: r[0] }); } t.ret(3, 23, 26, 6, R.madeira[1]); t.vl(16, 23, 28, R.madeira[0]); t.p(14, 26, R.luz[1]); t.p(18, 26, R.luz[1]); },
  atabaques({ t, R }) { const tam = (cx: number, y0: number, a: number, w0: number, r: Ramp) => { for (let j = 0; j < a; j++) { const w = w0 - (j / a) * w0 * 0.4 + Math.sin((j / a) * Math.PI) * 0.8; for (let i = -w; i <= w; i++) t.p(cx + i, y0 + j, j === 4 || j === a - 5 ? r[1] : i < -w * 0.4 ? R.madeira[3] : i > w * 0.5 ? R.madeira[1] : R.madeira[2]); } t.elipse(cx, y0, w0, 1.8, R.claro[2]); t.hl(cx - w0, cx + w0, y0 + 2, r[2]); }; tam(5, 12, 18, 4, VERM); tam(11.5, 17, 13, 3.4, R.luz); },
  tonel({ t, R }) { for (let j = 0; j < 20; j++) { const w = 5.4 + Math.sin((j / 19) * Math.PI) * 1.8; for (let i = -w; i <= w; i++) t.p(7.5 + i, 10 + j, j === 4 || j === 14 ? R.metal[1] : j === 3 || j === 13 ? R.metal[3] : i < -w * 0.5 ? R.madeira[3] : i > w * 0.5 ? R.madeira[1] : Math.round(i + 8) % 3 === 0 ? R.madeira[1] : R.madeira[2]); } t.elipse(7.5, 10, 5.6, 2, R.madeira[1]); t.elipse(7.5, 9.6, 4.6, 1.4, R.madeira[3]); t.ret(5, 4, 5, 6, R.claro[2]); t.vl(5, 4, 9, R.claro[3]); t.p(10, 6, R.claro[1]); t.hl(5, 9, 4, VERM[1]); },
  'viola-parede'({ t, R }) { t.linha(8, 8, 12, 1, R.madeira[0], 1); t.linha(9, 8, 13, 1, R.madeira[1], 1); t.ret(12, 0, 3, 2, R.madeira[1]); bola(t, 6, 10, 3.6, 3.2, R.madeira); bola(t, 8, 7, 2.4, 2.2, R.madeira); t.elipse(7, 8.6, 1, 1, PRETO); t.linha(5, 11, 12, 2, R.claro[3]); },
  isopor({ t, R }) { bx(t, 1, 3, 14, 12, R.agua, 4); t.ret(1, 3, 14, 4, R.claro[3]); t.hl(1, 14, 6, R.claro[1]); t.carimbo(3, 1, ['.aa..a', 'aaaaa.', '.aa..a'], { a: 0x7ca4c4 }); t.p(4, 2, PRETO); t.carimbo(9, 1, ['aa.a', 'aaa.', 'aa.a'], { a: 0xf0a060 }); t.hl(4, 11, 10, BRANCO); },
};
/** peças rentes à parede ou ao chão: sem contorno */
export const CHATOS_REGIONAIS = new Set(['tapete-folha', 'tapete-palha', 'tapete-la', 'tapete-couro', 'tapete-chita', 'bandeirinhas', 'cipo-parede', 'ervas', 'cano', 'trancas']);
