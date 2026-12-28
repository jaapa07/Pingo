/**
 * Pintores dos props de vila e de campo (src/data/catalogo-props.ts). Mesmo esquema de objetos.ts: sprite de
 * (w·16) × ((h + alto)·16) px nas cores de `dia`, luz de cima-esquerda, contorno de 1 px, nada de sorteio.
 */
import { Img, VAZIO, hex, ruido } from '../../pixel/tile';
import type { Rampa } from './pintor';
import { PINTORES_PROPS as P, fim, kit, lampiao, quatro, rampa, type CtxObjeto, type K } from './objetos';

const FLORES: Record<string, [string, string, string]> = {
  rosa: ['#a83a6a', '#f2668c', '#ffc0d4'], amarela: ['#b8842a', '#ffd33c', '#fff2a0'], branca: ['#a8a8c0', '#f4f0ff', '#ffffff'],
  vermelha: ['#8a2430', '#e0483c', '#ff9a78'], roxa: ['#5a3a9a', '#9a6ae0', '#d8b8ff'], laranja: ['#a8501c', '#f79a52', '#ffd09a'], azul: ['#2f4f9c', '#5f9af0', '#b8dcff'],
};
const CHAVES = Object.keys(FLORES);
/** cor pedida no spawn, ou uma fixa pela posição */
const cor = (x: CtxObjeto, padrao?: string): Rampa => (FLORES[String(x.spawn.cor ?? padrao ?? '')] ?? FLORES[CHAVES[ruido(x.spawn.x, x.spawn.y, 91) % CHAVES.length]]).map(hex);
const folhas = (k: K) => ['f', 'F', 'v', 'V'].map(k.c);
const PALHA = rampa('#a8782e', '#e0b850', '#f8e08c');
/** mourão de madeira de y0 até a base */
function mourao(k: K, x: number, y0: number, larg = 3, base = k.H - 2) { k.t.ret(x, y0, larg, base - y0, k.mad[1]); k.t.ret(x, y0, 1, base - y0, k.mad[2]); k.t.ret(x + larg - 1, y0, 1, base - y0, k.mad[0]); }
/** florzinha de 3×3 com miolo */
function flor(k: K, x: number, y: number, r: Rampa) { const { t } = k; t.p(x, y - 1, r[2]); t.p(x - 1, y, r[1]); t.p(x + 1, y, r[1]); t.p(x, y + 1, r[0]); t.p(x, y, k.c('y')); }
/** moita baixa com flores por cima */
function touceira(k: K, cx: number, cy: number, rx: number, ry: number, r: Rampa, n: number) {
  k.t.bolha(cx, cy, rx, ry, folhas(k));
  for (let i = 0; i < n; i++) { const a = i * 2.4 + cx, u = 0.35 + ((i * 37) % 10) / 18; flor(k, Math.round(cx + Math.cos(a) * rx * u), Math.round(cy + Math.sin(a) * ry * u) - 1, r); }
}

/* ------------------------------ quintal e praça ------------------------------ */
P.varal = (x) => {
  const k = kit(x), { t, W, H } = k;
  mourao(k, 2, 6); mourao(k, W - 5, 6); t.ret(0, 7, 7, 2, k.mad[1]); t.ret(0, 7, 7, 1, k.mad[2]); t.ret(W - 7, 7, 7, 2, k.mad[1]); t.ret(W - 7, 7, 7, 1, k.mad[2]);
  const yc = (i: number) => 9 + Math.round(2.6 * Math.sin((Math.PI * (i - 4)) / (W - 9)));
  for (let i = 4; i < W - 4; i++) t.p(i, yc(i), k.par[2]);
  const peca = (x0: number, w: number, h: number, r: Rampa, forma: 'toalha' | 'camisa' | 'calca') => {
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) {
      if (forma === 'camisa' && j > 4 && (i < 2 || i > w - 3)) continue;
      if (forma === 'calca' && j > 3 && i >= (w >> 1) - 1 && i <= (w >> 1)) continue;
      if (forma === 'camisa' && j < 2 && i > (w >> 1) - 2 && i < (w >> 1) + 1) continue;
      const y = yc(x0 + (w >> 1)) + 1 + j;
      t.p(x0 + i, y, i === 0 ? r[2] : i >= w - 2 || j === h - 1 ? r[0] : forma === 'toalha' && j % 5 === 3 ? r[2] : r[1]);
    }
    t.p(x0 + 1, yc(x0 + 1), k.det2[2]); t.p(x0 + w - 2, yc(x0 + w - 2), k.det2[2]);
  };
  peca(8, 9, 11, [k.par[0], k.par[1], k.br], 'camisa'); peca(19, 8, 12, k.det, 'calca'); peca(29, 11, 10, cor(x, 'vermelha'), 'toalha');
  return fim(k, { sombra: 'nenhuma' });
};
P.poco = (x) => {
  const k = kit(x), { t, W, H } = k;
  // anel de pedra com a água lá no fundo
  for (let j = 0; j < 13; j++) { const m = Math.round(13 - Math.max(0, j - 9) * 0.9); for (let i = -m; i <= m; i++) { const f = (i + m) / (m * 2), junta = j % 4 === 3 || (i + 40 + ((j / 4) | 0) * 3) % 6 === 0; t.p(16 + i, H - 15 + j, junta ? k.ped[0] : f < 0.35 ? k.ped[2] : f > 0.75 ? k.ped[0] : k.ped[1]); } }
  t.elipse(16, H - 16, 13, 4, k.ped[2]); t.elipse(16, H - 16, 10, 2.6, hex('#1a2238')); t.ret(11, H - 16, 9, 1, k.c('A')); t.p(13, H - 16, k.c('E'));
  mourao(k, 4, 14, 3, H - 14); mourao(k, W - 7, 14, 3, H - 14);
  t.ret(5, 17, W - 10, 2, k.mad[0]); t.ret(5, 17, W - 10, 1, k.mad[2]); t.ret(15, 19, 1, 8, k.par[2]);
  t.caixa(13, 26, 6, 5, k.mad); t.ret(13, 27, 6, 1, k.met[2]);
  for (let j = 0; j < 12; j++) { const m = Math.round(4 + j * 1.05); for (let i = -m; i <= m; i++) t.p(16 + i, 3 + j, j === 0 ? k.tel[2] : j === 11 ? k.tel[0] : (j % 4 === 3 ? k.tel[0] : (i + j) % 4 === 0 ? k.tel[2] : i > m - 3 ? k.tel[0] : k.tel[1])); }
  return fim(k, { sombra: 'elipse' });
};
P.horta = (x) => {
  const k = kit(x), { t, W, H } = k, terra: Rampa = [k.c('m'), k.mad[1], k.mad[2]], fl = folhas(k);
  t.ret(1, 2, W - 2, H - 4, k.mad[1]); t.ret(1, 2, W - 2, 1, k.mad[2]); t.ret(1, H - 5, W - 2, 3, k.mad[0]); t.ret(1, H - 5, W - 2, 1, k.mad[2]);
  t.ret(3, 4, W - 6, H - 10, terra[0]);
  for (let j = 5; j < H - 7; j++) for (let i = 4; i < W - 4; i++) if ((i * 3 + j * 7) % 13 === 0) t.p(i, j, terra[1]);
  // três fileiras: alface, cenoura e milho verde
  for (let i = 0; i < 5; i++) { const cx = 8 + i * 8; t.bolha(cx, 8, 3, 2.4, fl); t.p(cx, 7, k.c('L')); }
  for (let i = 0; i < 7; i++) { const cx = 7 + i * 6; t.p(cx, 15, fl[2]); t.p(cx - 1, 14, fl[3]); t.p(cx + 1, 14, fl[2]); t.p(cx, 13, fl[3]); t.p(cx, 16, hex('#f28a3c')); t.p(cx, 17, hex('#c85a24')); }
  for (let i = 0; i < 6; i++) { const cx = 8 + i * 7; t.ret(cx, 19, 1, 6, fl[1]); t.p(cx - 1, 20, fl[2]); t.p(cx - 2, 19, fl[3]); t.p(cx + 1, 21, fl[2]); t.p(cx + 2, 20, fl[2]); t.p(cx + 1, 18, k.c('y')); t.p(cx, 18, k.c('y')); }
  return fim(k, { sombra: 'nenhuma' });
};
P['pilha-lenha'] = (x) => {
  const k = kit(x), { t, W, H } = k;
  const fila = (y: number, x0: number, n: number) => { for (let i = 0; i < n; i++) { const cx = x0 + i * 6; t.elipse(cx, y, 3, 3, k.mad[0]); t.elipse(cx, y, 2.2, 2.2, k.mad[2]); t.p(cx, y, k.mad[1]); t.p(cx - 1, y - 1, k.c('U')); t.p(cx + 1, y + 1, k.mad[1]); } };
  fila(H - 5, 4, 5); fila(H - 10, 7, 4); fila(H - 15, 10, 3);
  t.ret(W - 4, H - 8, 2, 6, k.mad[0]);
  return fim(k, { sombra: 'elipse' });
};
function barril(k: K, x: number, y: number) {
  const { t } = k;
  for (let j = 0; j < 13; j++) { const m = j < 2 || j > 10 ? 4 : 5; for (let i = -m; i <= m; i++) t.p(x + i, y + j, j === 3 || j === 9 ? k.met[i < 0 ? 2 : 0] : i < -2 ? k.mad[2] : i > 2 ? k.mad[0] : (i + 10) % 3 === 0 ? k.mad[0] : k.mad[1]); }
  t.elipse(x, y, 4, 1.4, k.mad[0]); t.ret(x - 3, y, 6, 1, k.mad[2]);
}
P.barris = (x) => {
  const k = kit(x), { t, H } = k;
  barril(k, 8, H - 15);
  t.caixa(16, H - 12, 13, 11, k.mad); t.ret(17, H - 9, 11, 1, k.mad[0]); t.ret(17, H - 5, 11, 1, k.mad[0]); t.linha(18, H - 11, 27, H - 3, k.mad[2]);
  t.ret(18, H - 14, 9, 2, k.c('v')); for (const [i, c] of [[19, 'X'], [22, 'o'], [25, 'y']] as [number, string][]) { t.ret(i, H - 15, 2, 2, k.c(c)); }
  return fim(k, { sombra: 'elipse' });
};
P.carroca = (x) => {
  const k = kit(x), { t, W, H } = k;
  // carga de feno
  t.bolha(20, 12, 17, 8, [PALHA[0], PALHA[1], PALHA[2], hex('#fff0b0')]); for (let i = 0; i < 26; i++) t.p(6 + ((i * 11) % 29), 7 + ((i * 5) % 11), PALHA[i % 2 ? 0 : 2]);
  t.caixa(3, 15, 36, 8, k.mad); t.ret(4, 18, 34, 1, k.mad[0]); for (let i = 7; i < 38; i += 7) t.ret(i, 15, 1, 8, k.mad[0]);
  t.linha(38, 20, W - 2, H - 6, k.mad[1], 2); t.ret(W - 6, H - 8, 5, 2, k.mad[2]);
  // roda maciça de carro de boi
  t.elipse(20, H - 9, 8, 8, k.mad[0]); t.elipse(20, H - 9, 6.6, 6.6, k.mad[1]); t.elipse(18, H - 11, 3.4, 3.4, k.mad[2]);
  t.linha(13, H - 9, 27, H - 9, k.mad[0]); t.linha(20, H - 16, 20, H - 2, k.mad[0]); t.elipse(20, H - 9, 2, 2, k.met[1]); t.p(19, H - 10, k.met[2]);
  return fim(k, { sombra: 'elipse' });
};
P.barraca = (x) => {
  const k = kit(x), { t, W, H } = k, lona = cor(x, 'vermelha');
  for (const px of [3, W - 6]) mourao(k, px, 14);
  t.ret(5, 20, W - 10, H - 34, hex('#3a2c3c'));
  // bancada com frutas
  t.caixa(2, H - 15, W - 4, 13, k.mad); for (let i = 6; i < W - 4; i += 6) t.ret(i, H - 11, 1, 9, k.mad[0]); t.ret(2, H - 15, W - 4, 2, k.mad[2]);
  const montes: [number, string, string][] = [[8, '#e0483c', '#ff9a78'], [17, '#f79a2e', '#ffd08a'], [26, '#6cc04a', '#c8f07a'], [35, '#ffd33c', '#fff2a0'], [42, '#b04a9a', '#e8a0d8']];
  for (const [cx, a, b] of montes) for (const [i, j] of [[-3, 0], [0, 0], [3, 0], [-1, -2], [2, -2]] as [number, number][]) if (cx + i < W - 3) { t.ret(cx + i, H - 18 + j, 2, 2, hex(a)); t.p(cx + i, H - 18 + j, hex(b)); }
  // toldo listrado com babado
  for (let j = 0; j < 14; j++) { const ins = Math.max(0, 5 - j); for (let i = ins; i < W - ins; i++) { const lis = ((i / 6) | 0) % 2 === 0; if (j > 10 && (i % 6 === 0 || i % 6 === 5) && j === 13) continue; t.p(i, 2 + j, j === 0 ? k.br : lis ? lona[j > 10 ? 0 : j < 3 ? 2 : 1] : j > 10 ? k.par[0] : k.br); } }
  lampiao(k, (W >> 1) - 1, 18);
  return fim(k, { luzes: [[W >> 1, H - 14, 24]] });
};
const BANDEIRAS = ['#e0483c', '#ffd33c', '#4f8ae0', '#6cc04a', '#f2668c', '#f79a52'].map(hex);
P['varal-bandeiras'] = (x) => {
  const k = kit(x), { t, W, H } = k;
  for (const px of [6, W - 9]) { mourao(k, px, 5); t.ret(px - 1, 3, 5, 3, k.det2[1]); t.ret(px - 1, 3, 5, 1, k.det2[2]); }
  for (const [y0, fase] of [[7, 0], [15, 3]] as [number, number][]) for (let i = 9; i < W - 9; i++) {
    const y = y0 + Math.round(5 * Math.sin((Math.PI * (i - 9)) / (W - 18)));
    t.p(i, y, k.par[2]);
    const u = (i - 9) % 8, n = ((i - 9) / 8) | 0; if (u > 5) continue;
    for (let j = 1; j < 8; j++) { if (j > 5 && u > 7 - j - 0 && u < j - 2) continue; if (j === 7 && u > 0 && u < 5) continue; if (j === 6 && u > 1 && u < 4) continue; t.p(i, y + j, u === 5 ? BANDEIRAS[(n + fase) % 6] - 0x101010 : BANDEIRAS[(n + fase) % 6]); }
  }
  k.t.contornar(k.k);
  return { img: t.img, sombra: 'nenhuma' };
};
P.portal = (x) => {
  const k = kit(x), { t, W, H } = k;
  for (const px of [3, W - 12]) {
    t.caixa(px, H - 14, 9, 13, k.ped); t.ret(px + 1, H - 10, 7, 1, k.ped[0]); t.ret(px + 1, H - 6, 7, 1, k.ped[0]); t.ret(px + 4, H - 13, 1, 3, k.ped[0]); t.ret(px - 1, H - 15, 11, 2, k.ped[2]);
    mourao(k, px + 2, 14, 5, H - 15);
  }
  // viga dupla, telhadinho e emblema da folha no meio
  t.ret(1, 16, W - 2, 5, k.mad[1]); t.ret(1, 16, W - 2, 1, k.mad[2]); t.ret(1, 20, W - 2, 1, k.mad[0]); t.ret(6, 25, W - 12, 2, k.mad[1]); t.ret(6, 26, W - 12, 1, k.mad[0]);
  for (let j = 0; j < 9; j++) { const ins = Math.max(0, 4 - j); for (let i = ins; i < W - ins; i++) t.p(i, 6 + j, j === 0 ? k.tel[2] : j === 8 ? k.tel[0] : j % 4 === 3 ? k.tel[0] : (i + ((j / 4) | 0) * 2) % 4 === 1 ? k.tel[2] : k.tel[1]); }
  t.elipse(W / 2, 21, 9, 7, k.det2[0]); t.elipse(W / 2, 21, 8, 6, k.par[1]); t.elipse(W / 2 - 1, 20, 5, 3, k.par[2]);
  for (const [i, j] of [[0, -3], [1, -3], [-1, -2], [0, -2], [1, -2], [2, -2], [-2, -1], [-1, -1], [0, -1], [1, -1], [-2, 0], [-1, 0], [0, 0], [-3, 1], [-2, 1], [-4, 2]]) t.p(W / 2 + i + 1, 21 + j, k.det[1]);
  lampiao(k, 12, 27); lampiao(k, W - 15, 27);
  return fim(k, { sombra: 'nenhuma', luzes: [[13, H - 8, 18], [W - 14, H - 8, 18]] });
};
P.pergolado = (x) => {
  const k = kit(x), { t, W, H } = k, r = cor(x, 'rosa');
  for (const px of [4, W - 8]) { mourao(k, px, 12, 4); t.ret(px - 2, H - 5, 8, 4, k.ped[1]); t.ret(px - 2, H - 5, 8, 1, k.ped[2]); }
  t.ret(1, 13, W - 2, 3, k.mad[1]); t.ret(1, 13, W - 2, 1, k.mad[2]); for (let i = 4; i < W - 3; i += 7) { t.ret(i, 9, 3, 6, k.mad[1]); t.ret(i, 9, 1, 6, k.mad[2]); }
  for (let i = 0; i < 9; i++) { const cx = 6 + i * 6.5, cy = 10 + ((i * 5) % 4); t.bolha(cx, cy, 5.5, 4, folhas(k)); }
  for (let i = 0; i < 22; i++) flor(k, 4 + ((i * 17) % (W - 8)), 7 + ((i * 7) % 9), r);
  for (const [px, h] of [[5, 13], [W - 7, 17], [11, 6], [W - 14, 5]] as [number, number][]) for (let j = 0; j < h; j++) { t.p(px + (j % 4 === 3 ? 1 : 0), 15 + j, j % 5 === 2 ? r[1] : k.c(j % 2 ? 'F' : 'v')); }
  return fim(k, { sombra: 'nenhuma' });
};
P.floreira = (x) => {
  const k = kit(x), { t, W, H } = k, r = cor(x);
  t.bolha(9, H - 9, 7, 4.5, folhas(k)); t.bolha(22, H - 9, 7, 4.5, folhas(k)); t.bolha(16, H - 11, 7, 4, folhas(k));
  for (const [i, j] of [[5, 9], [9, 12], [12, 8], [16, 13], [19, 9], [23, 12], [27, 9], [8, 7], [24, 7], [15, 9]]) flor(k, i, H - j, r);
  for (let i = 1; i < W - 1; i += 6) { t.ret(i, H - 6, 5, 4, k.ped[1]); t.ret(i, H - 6, 5, 1, k.ped[2]); t.ret(i + 4, H - 5, 1, 3, k.ped[0]); t.ret(i, H - 3, 5, 1, k.ped[0]); }
  return fim(k, { sombra: 'elipse' });
};
P.vaso = (x) => {
  const k = kit(x), { t, H } = k, barro = rampa('#8a3e28', '#c8643c', '#f09a68');
  touceira(k, 8, H - 11, 6, 4.5, cor(x), 6);
  for (let j = 0; j < 7; j++) { const m = 5 - (j >> 1); t.ret(8 - m, H - 8 + j, m * 2, 1, j < 2 ? barro[2] : barro[1]); t.p(8 + m - 1, H - 8 + j, barro[0]); }
  return fim(k, { sombra: 'elipse' });
};
P['mesa-praca'] = (x) => {
  const k = kit(x), { t, H } = k;
  for (const cx of [7, 40]) { t.ret(cx - 3, H - 8, 7, 6, k.ped[1]); t.ret(cx + 2, H - 8, 2, 6, k.ped[0]); t.elipse(cx, H - 9, 4.5, 2, k.ped[2]); }
  t.ret(20, H - 10, 7, 9, k.ped[1]); t.ret(25, H - 10, 2, 9, k.ped[0]); t.ret(17, H - 2, 13, 1, k.ped[0]);
  t.elipse(23.5, H - 11, 10, 3.6, k.ped[0]); t.elipse(23.5, H - 12, 10, 3.6, k.ped[2]);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) t.p(20 + i, H - 14 + j, (i + j) % 2 ? k.met[0] : k.br);
  t.p(21, H - 15, k.c('X')); t.p(25, H - 14, k.det[1]);
  return fim(k, { sombra: 'elipse' });
};
P.balanco = (x) => {
  const k = kit(x), { t, W, H } = k;
  t.linha(3, H - 2, 8, 4, k.mad[1], 2); t.linha(13, H - 2, 8, 4, k.mad[0], 2); t.linha(W - 4, H - 2, W - 9, 4, k.mad[0], 2); t.linha(W - 14, H - 2, W - 9, 4, k.mad[1], 2);
  t.ret(5, 3, W - 10, 3, k.mad[1]); t.ret(5, 3, W - 10, 1, k.mad[2]);
  for (const cx of [17, 28]) { t.ret(cx, 6, 1, 15, k.par[2]); t.ret(cx + 6, 6, 1, 15, k.par[2]); t.ret(cx - 1, 21, 9, 2, k.c('X')); t.ret(cx - 1, 21, 9, 1, k.c('o')); }
  return fim(k, { sombra: 'elipse' });
};
P['relogio-praca'] = (x) => {
  const k = kit(x), { t, H } = k;
  t.ret(7, 16, 2, H - 20, k.met[1]); t.ret(7, 16, 1, H - 20, k.met[2]); t.ret(5, H - 5, 6, 4, k.met[0]); t.ret(5, H - 5, 6, 1, k.met[2]); t.ret(6, 24, 4, 2, k.met[0]);
  t.elipse(8, 10, 6.5, 6.5, k.met[0]); t.elipse(8, 10, 5, 5, k.luz); t.elipse(7, 9, 3, 3, k.br); for (const [i, j] of [[0, -4], [4, 0], [0, 4], [-4, 0]]) t.p(8 + i, 10 + j, k.k);
  t.linha(8, 10, 8, 7, k.k); t.linha(8, 10, 10, 11, k.k); t.ret(6, 2, 4, 2, k.met[1]); t.ret(7, 1, 2, 1, k.met[2]);
  return fim(k, { sombra: 'elipse', luzes: [[8, 10, 12], [8, H - 6, 20]] });
};
P.bicicleta = (x) => {
  const k = kit(x), { t, H } = k, q = cor(x, 'azul');
  for (const cx of [8, 24]) { t.elipse(cx, H - 7, 5.4, 5.4, k.met[0]); t.elipse(cx, H - 7, 4, 4, VAZIO); for (const [i, j] of [[-3, 0], [3, 0], [0, -3], [0, 3], [2, 2], [-2, -2]]) t.p(cx + i, H - 7 + j, k.met[2]); t.p(cx, H - 7, k.met[2]); }
  t.linha(8, H - 7, 13, H - 14, q[1]); t.linha(13, H - 14, 21, H - 14, q[2]); t.linha(13, H - 14, 17, H - 7, q[1]); t.linha(17, H - 7, 21, H - 14, q[0]); t.linha(17, H - 7, 8, H - 7, q[0]); t.linha(24, H - 7, 21, H - 15, q[1]);
  t.ret(10, H - 16, 6, 2, k.mad[0]); t.ret(19, H - 16, 5, 1, k.met[2]); t.caixa(23, H - 15, 6, 5, PALHA); flor(k, 25, H - 16, cor(x, 'rosa'));
  return fim(k, { sombra: 'elipse' });
};
P['joao-de-barro'] = (x) => {
  const k = kit(x), { t, H } = k, barro = rampa('#8a5a38', '#b8804e', '#dcaa74');
  mourao(k, 6, 14, 4); t.esfera(8, 9, 6, 6, barro); t.ret(2, 13, 13, 2, barro[0]); t.elipse(6.5, 10, 2.4, 3, hex('#2a1a1a')); t.linha(8, 6, 9, 12, barro[0]);
  t.esfera(13, 3, 2, 1.8, rampa('#7a4426', '#b0683a', '#e0a068')); t.p(15, 3, k.c('y')); t.p(13, 2, k.k); t.p(11, 4, hex('#7a4426'));
  void H; return fim(k, { sombra: 'elipse' });
};
P.espantalho = (x) => {
  const k = kit(x), { t, H } = k, q = cor(x, 'vermelha');
  mourao(k, 7, 12, 2); t.ret(1, 15, 14, 2, k.mad[1]);
  for (let j = 0; j < 9; j++) for (let i = 3; i < 13; i++) t.p(i, 14 + j, i < 5 ? q[2] : i > 10 ? q[0] : (i + j) % 4 === 0 ? q[0] : q[1]);
  for (const i of [0, 1, 14, 15]) t.ret(i, 14 + (i % 2), 1, 4, PALHA[i % 2 ? 2 : 1]); for (let i = 3; i < 13; i += 2) t.p(i, 23, PALHA[1]);
  t.esfera(8, 9, 4, 4, [PALHA[0], hex('#e8c890'), hex('#fbe6bc')]); t.p(6, 9, k.k); t.p(9, 9, k.k); t.ret(6, 11, 4, 1, k.mad[0]);
  t.ret(1, 6, 14, 2, PALHA[1]); t.ret(1, 6, 14, 1, PALHA[2]); t.ret(4, 2, 8, 4, PALHA[1]); t.ret(4, 2, 7, 1, PALHA[2]); t.ret(4, 5, 8, 1, k.c('X')); void H;
  return fim(k, { sombra: 'elipse' });
};
P['feno-campo'] = (x) => {
  const k = kit(x), { t, H } = k;
  const fardo = (x0: number, y0: number, w: number, h: number) => { t.caixa(x0, y0, w, h, PALHA); for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const u = (i * 5 + j * 3) % 7; if (u === 0) t.p(x0 + i, y0 + j, PALHA[0]); else if (u === 3) t.p(x0 + i, y0 + j, PALHA[2]); } t.ret(x0 + 3, y0, 1, h, k.mad[1]); t.ret(x0 + w - 4, y0, 1, h, k.mad[1]); };
  fardo(2, H - 10, 14, 9); fardo(16, H - 10, 14, 9); fardo(9, H - 15, 13, 6);
  return fim(k, { sombra: 'elipse' });
};
P.colmeia = (x) => {
  const k = kit(x), { t, H } = k;
  [[3, k.det], [18, k.det2]].forEach(([x0, r]) => { const a = x0 as number, q = r as Rampa; t.caixa(a, H - 13, 11, 10, q); t.ret(a - 1, H - 15, 13, 3, k.met[1]); t.ret(a - 1, H - 15, 13, 1, k.met[2]); t.ret(a, H - 9, 11, 1, q[0]); t.ret(a + 3, H - 5, 5, 1, k.k); t.ret(a + 1, H - 3, 2, 2, k.mad[0]); t.ret(a + 8, H - 3, 2, 2, k.mad[0]); });
  for (const [i, j] of [[15, 9], [14, 14], [29, 12]]) { t.p(i, H - j, k.c('y')); t.p(i + 1, H - j, k.k); }
  return fim(k, { sombra: 'elipse' });
};
P['cata-vento'] = (x) => {
  const k = kit(x), { t, H } = k;
  t.linha(2, H - 2, 7, 15, k.met[1]); t.linha(13, H - 2, 8, 15, k.met[0]); for (let y = 22; y < H - 4; y += 8) { const u = (y - 15) / (H - 17), m = Math.round(u * 5.5); t.ret(8 - m, y, m * 2, 1, k.met[1]); t.linha(8 - m, y, 8 + Math.round(((y + 7 - 15) / (H - 17)) * 5.5), Math.min(H - 3, y + 7), k.met[0]); }
  for (let a = 0; a < 8; a++) { const g = (a * Math.PI) / 4 + 0.2, cx = 8, cy = 9; for (let r = 2; r < 7; r++) { t.p(cx + Math.cos(g) * r, cy + Math.sin(g) * r, a % 2 ? k.c('X') : k.br); t.p(cx + Math.cos(g + 0.22) * r, cy + Math.sin(g + 0.22) * r, a % 2 ? k.c('x') : k.par[0]); } }
  t.elipse(8, 9, 1.5, 1.5, k.met[2]); t.ret(13, 8, 3, 3, k.c('X'));
  return fim(k, { sombra: 'elipse' });
};

/* ------------------------------ litoral e porto ------------------------------ */
P['rede-secando'] = (x) => {
  const k = kit(x), { t, W, H } = k;
  mourao(k, 2, 5); mourao(k, W - 5, 5); mourao(k, (W >> 1) - 1, 7, 2);
  const yc = (i: number) => 7 + Math.round(3 * Math.abs(Math.sin((Math.PI * (i - 3)) / ((W - 7) / 2))));
  for (let i = 4; i < W - 4; i++) { const y0 = yc(i), h = 15 + ((i * 3) % 5); t.p(i, y0, k.mad[2]); for (let j = 1; j < h; j++) if ((i + j) % 4 === 0 || (i - j + 60) % 4 === 0) t.p(i, y0 + j, j > h - 4 ? k.det[0] : k.det[2]); }
  for (let i = 7; i < W - 6; i += 7) { t.elipse(i, yc(i) + 1, 1.6, 1.6, k.c(i % 2 ? 'X' : 'o')); t.p(i - 1, yc(i), k.br); }
  const img = t.img, saida = kit(x).t; // contorna só madeira e boias: a trama da rede fica leve
  void saida; for (const px of [1, 5, W - 6, W - 2]) for (let y = 4; y < H - 2; y++) if (img.get(px, y) === VAZIO) img.set(px, y, k.k);
  t.ret(1, 4, 5, 1, k.k); t.ret(W - 6, 4, 5, 1, k.k); t.ret(1, H - 2, 5, 1, k.k); t.ret(W - 6, H - 2, 5, 1, k.k);
  return { img, sombra: 'nenhuma' };
};
P['guarda-sol'] = (x) => {
  const k = kit(x), { t, W, H } = k, q = cor(x, 'vermelha'), c2 = cor({ ...x, spawn: { ...x.spawn, cor: x.spawn.cor === 'azul' ? 'amarela' : 'azul' } });
  // canga estendida, cabo e copa em gomos
  for (let j = 0; j < 8; j++) for (let i = 0; i < 17; i++) t.p(13 + i + (j >> 1) * 0, H - 10 + j, i % 6 < 3 ? c2[1] : k.br); t.ret(13, H - 3, 17, 1, c2[0]);
  t.ret(11, 12, 2, H - 15, k.par[1]); t.ret(12, 12, 1, H - 15, k.par[0]);
  for (let j = 0; j < 11; j++) { const m = Math.round(11 * Math.sqrt(1 - Math.pow(1 - (j + 1) / 11, 2))); for (let i = -m; i <= m; i++) { const g = Math.floor(((i / Math.max(1, m)) * 0.5 + 0.5) * 5.99); const claro = i < -m * 0.2; t.p(12 + i, 2 + j, g % 2 ? (claro ? k.br : k.par[0]) : j < 3 ? q[2] : claro ? q[1] : q[0]); } }
  t.ret(12, 0, 1, 2, k.met[2]); void W;
  return fim(k, { sombra: 'elipse' });
};
P['castelo-areia'] = (x) => {
  const k = kit(x), { t, H } = k, r = ['s', 'S', 'Z'].map(k.c);
  t.esfera(8, H - 4, 7, 3, r); for (const [cx, h] of [[4, 9], [12, 9], [8, 13]] as [number, number][]) { t.ret(cx - 2, H - 2 - h, 5, h - 1, r[1]); t.ret(cx - 2, H - 2 - h, 1, h - 1, r[2]); t.ret(cx + 2, H - 2 - h, 1, h - 1, r[0]); for (const i of [-2, 0, 2]) t.p(cx + i, H - 3 - h, r[2]); }
  t.ret(7, H - 7, 2, 4, r[0]); t.ret(8, H - 18 + 1, 1, 3, k.mad[1]); t.ret(9, H - 17, 3, 2, k.c('X'));
  return fim(k, { sombra: 'nenhuma' });
};
P.cocos = (x) => {
  const k = kit(x), { t, H } = k, verde: Rampa = ['f', 'F', 'v', 'V'].map(k.c);
  for (const [cx, cy] of [[4, H - 5], [11, H - 5], [8, H - 10]] as [number, number][]) { t.esfera(cx, cy, 3.4, 3.4, verde); t.p(cx, cy - 2, k.mad[1]); }
  return fim(k, { sombra: 'elipse' });
};
P['ancora-pedra'] = (x) => {
  const k = kit(x), { t, H } = k;
  t.esfera(8, H - 5, 7, 4, k.ped); t.ret(2, H - 4, 12, 2, k.ped[0]);
  t.ret(7, 6, 2, H - 14, k.met[1]); t.ret(7, 6, 1, H - 14, k.met[2]); t.elipse(8, 4, 2.6, 2.6, k.met[1]); t.p(8, 4, VAZIO); t.ret(3, 9, 10, 2, k.met[1]); t.ret(3, 9, 10, 1, k.met[2]);
  t.curva([2, H - 15], [3, H - 7], [8, H - 8], (a, b) => t.ret(a, b, 2, 2, k.met[1])); t.curva([14, H - 15], [13, H - 7], [8, H - 8], (a, b) => t.ret(a - 1, b, 2, 2, k.met[0])); t.ret(1, H - 16, 3, 2, k.met[2]); t.ret(12, H - 16, 3, 2, k.met[1]);
  t.linha(8, 12, 12, H - 10, k.par[1]); t.linha(12, H - 10, 6, H - 7, k.par[0]);
  return fim(k, { sombra: 'elipse' });
};
P['remos-boia'] = (x) => {
  const k = kit(x), { t, H } = k;
  t.linha(3, H - 3, 9, 6, k.mad[2], 2); t.ret(8, 2, 4, 7, k.det[1]); t.ret(8, 2, 1, 7, k.det[2]); t.linha(13, H - 3, 6, 8, k.mad[1], 2); t.ret(3, 4, 4, 7, k.det2[1]); t.ret(3, 4, 1, 7, k.det2[2]);
  t.elipse(8, H - 7, 5.4, 5.4, k.c('X')); t.elipse(8, H - 7, 2.4, 2.4, VAZIO); for (const [i, j] of [[-4, 0], [4, 0], [0, -4], [0, 4]]) t.ret(8 + i - 1, H - 7 + j - 1, 2, 2, k.br);
  return fim(k, { sombra: 'elipse' });
};
P.peixes = (x) => {
  const k = kit(x), { t, H } = k;
  t.caixa(1, H - 9, 14, 8, k.mad); t.ret(2, H - 6, 12, 1, k.mad[0]); t.ret(2, H - 11, 12, 3, k.c('E'));
  for (const [i, j] of [[3, 12], [7, 13], [10, 11]]) { t.ret(i, H - j, 4, 2, k.c('e')); t.ret(i, H - j + 1, 4, 1, k.c('a')); t.p(i + 4, H - j, k.c('e')); t.p(i, H - j, k.k); }
  return fim(k, { sombra: 'elipse' });
};
P.pipa = (x) => {
  const k = kit(x), { t, H } = k, q = cor(x, 'amarela'), q2 = cor(x, 'vermelha');
  mourao(k, 3, H - 22, 3); t.ret(2, H - 24, 5, 3, k.det2[1]); t.curva([5, H - 20], [13, H - 24], [10, 18], (a, b) => t.p(a, b, k.par[2]));
  // losango com vareta e rabiola
  for (let j = 0; j < 16; j++) { const m = j < 7 ? j : Math.round((15 - j) * 0.78); for (let i = -m; i <= m; i++) t.p(9 + i, 2 + j, i === 0 || j === 7 ? k.mad[1] : (i < 0) === (j < 7) ? q[1] : i < 0 ? q2[1] : q2[2]); }
  t.curva([9, 18], [2, 24], [8, 34], (a, b, u) => { t.p(a, b, k.par[1]); if (Math.round(u * 40) % 9 === 0) { t.p(a - 1, b, q2[1]); t.p(a + 1, b, q[1]); } });
  return fim(k, { sombra: 'nenhuma' });
};

/* ------------------------------ mata, campo e pedra ------------------------------ */
P.toco = (x) => {
  const k = kit(x), { t, H } = k;
  t.ret(3, H - 9, 10, 8, k.mad[1]); t.ret(3, H - 9, 2, 8, k.mad[2]); t.ret(10, H - 9, 3, 8, k.mad[0]); t.ret(1, H - 3, 3, 2, k.mad[1]); t.ret(12, H - 3, 3, 2, k.mad[0]);
  t.elipse(8, H - 9, 5.4, 2.6, k.mad[2]); t.elipse(8, H - 9, 3.4, 1.5, k.mad[1]); t.p(8, H - 9, k.mad[0]); t.manchar(4, H - 5, 2, 2, k.c('v'));
  for (const [cx, cy] of [[13, H - 6], [2, H - 6]] as [number, number][]) { t.ret(cx, cy, 1, 3, k.br); t.ret(cx - 1, cy - 1, 3, 1, k.c('X')); t.p(cx, cy - 2, k.c('o')); }
  return fim(k, { sombra: 'elipse' });
};
P.hibisco = (x) => { const k = kit(x), { t, H } = k; t.bolha(8, H - 7, 7, 6, folhas(k)); touceira(k, 8, H - 9, 6, 4, cor(x), 7); void t; return fim(k, { sombra: 'elipse' }); };
P.pedra = (x) => {
  const k = kit(x), { t, H } = k, r = ['r', 'R', 'q', 'Q'].map(k.c), v = ruido(x.spawn.x, x.spawn.y, 92) % 2;
  t.esfera(v ? 7 : 8, H - 7, 6.5, 5.5, r); if (v) t.esfera(12, H - 4, 3, 2.6, r); t.linha(6, H - 11, 8, H - 6, r[0]); if (!k.neve) t.manchar(5, H - 11, 3, 1.4, k.c('F'), [r[2], r[3]]); else t.manchar(7, H - 11, 5, 2, k.br, [r[1], r[2], r[3]]);
  return fim(k, { sombra: 'elipse' });
};
P.samambaia = (x) => {
  const k = kit(x), { t } = k, f = folhas(k);
  for (const [dx, dy] of [[-7, -1], [7, -1], [-6, -6], [6, -6], [-3, -9], [3, -9], [0, 3]]) t.curva([8, 11], [8 + dx * 0.5, 9 + dy * 0.9], [8 + dx, 11 + dy], (a, b, u) => { t.p(a, b, u < 0.4 ? f[1] : f[2]); if (Math.round(u * 20) % 3 === 0) { t.p(a, b + 1, f[0]); t.p(a, b - 1, u > 0.5 ? f[3] : f[2]); } });
  return { img: t.img, sombra: 'nenhuma' };
};
P.florada = (x) => {
  const k = kit(x), { t } = k, r = cor(x), f = folhas(k);
  for (const [a, b] of [[3, 13], [6, 10], [10, 13], [13, 11], [8, 7], [4, 6], [12, 5]]) { t.ret(a, b, 1, 3, f[1]); t.p(a - 1, b + 2, f[2]); flor(k, a, b - 1, r); }
  return { img: t.img, sombra: 'nenhuma' };
};

/* ------------------------------ indústria, mina e neve ------------------------------ */
P['vagonete-minerio'] = (x) => {
  const k = kit(x), { t, W, H } = k, ferro = k.met, min = ['r', 'R', 'q'].map(k.c);
  for (const [cx, cy, r] of [[9, 7, 4], [16, 5, 5], [23, 7, 4]] as [number, number, number][]) t.esfera(cx, H - 16 + cy - 2, r, 3.4, min); for (const [a, b] of [[12, 13], [19, 14], [24, 11]]) { t.p(a, H - b, k.c('y')); t.p(a + 1, H - b, k.br); }
  for (let j = 0; j < 9; j++) { const ins = j >> 1; for (let i = 3 + ins; i < W - 3 - ins; i++) t.p(i, H - 12 + j, j === 0 ? ferro[2] : i < 6 + ins ? ferro[2] : i > W - 7 - ins ? ferro[0] : (i % 8 === 0) ? ferro[0] : ferro[1]); }
  for (const cx of [10, 21]) { t.elipse(cx, H - 3, 2.6, 2.6, ferro[0]); t.p(cx, H - 3, ferro[2]); }
  return fim(k, { sombra: 'elipse' });
};
P.tambores = (x) => {
  const k = kit(x), { t, H } = k;
  const tambor = (cx: number, y: number, r: Rampa) => { for (let j = 0; j < 11; j++) for (let i = -3; i <= 3; i++) t.p(cx + i, y + j, j === 3 || j === 7 ? r[0] : i < -1 ? r[2] : i > 1 ? r[0] : r[1]); t.elipse(cx, y, 3.4, 1.2, r[2]); t.p(cx + 1, y, r[0]); };
  tambor(4, H - 13, k.det); tambor(12, H - 13, k.tel); tambor(8, H - 11, k.det2);
  return fim(k, { sombra: 'elipse' });
};
P.engrenagem = (x) => {
  const k = kit(x), { t, W, H } = k, r = k.met, cx = W / 2, cy = 14;
  t.caixa(6, H - 8, W - 12, 7, k.ped); t.ret(4, H - 9, W - 8, 2, k.ped[2]);
  for (let a = 0; a < 8; a++) { const g = (a * Math.PI) / 4 + 0.39; t.elipse(cx + Math.cos(g) * 10.5, cy + Math.sin(g) * 10.5, 2.6, 2.6, r[a > 3 && a < 7 ? 2 : 1]); }
  t.elipse(cx, cy, 9.6, 9.6, r[0]); t.elipse(cx - 0.5, cy - 0.5, 8.6, 8.6, r[1]); t.elipse(cx - 2.5, cy - 3, 4.6, 4, r[2]); t.elipse(cx, cy, 5, 5, r[1]); t.elipse(cx, cy, 3.4, 3.4, r[0]); t.elipse(cx, cy, 2, 2, k.k);
  for (const [i, j] of [[-6, 2], [6, -2], [2, 6], [-2, -6]]) t.p(cx + i, cy + j, k.c('X'));
  return fim(k, { sombra: 'elipse' });
};
P['boneco-neve'] = (x) => {
  const k = kit(x), { t, H } = k, nv = rampa('#b9c6e6', '#e8f0ff', '#ffffff');
  t.esfera(8, H - 8, 6.6, 6.4, nv); t.esfera(8, H - 18, 4.8, 4.6, nv);
  t.p(6, H - 19, k.k); t.p(9, H - 19, k.k); t.ret(8, H - 17, 4, 1, hex('#f28a3c')); for (const y of [11, 8, 5]) t.p(8, H - y, k.k);
  t.ret(3, H - 15, 10, 2, k.c('X')); t.ret(10, H - 14, 2, 5, k.c('X')); t.p(11, H - 10, k.c('x')); t.linha(2, H - 11, -1, H - 15, k.mad[1]); t.linha(14, H - 11, 16, H - 14, k.mad[1]);
  t.ret(3, H - 23, 10, 1, k.k); t.ret(5, H - 28, 6, 5, hex('#3a3450')); t.ret(5, H - 25, 6, 1, k.c('X'));
  return fim(k, { sombra: 'elipse' });
};
export const NOMES_PROPS = Object.keys(P);
void Img;

/* ------------------------------ gruta ------------------------------ */
const BRILHOS: Record<string, [string, string, string]> = { azul: ['#1f6fa8', '#4fc8f0', '#d0faff'], verde: ['#2a8a4c', '#74e884', '#e6ffd2'], rosa: ['#9c3a90', '#f07cdc', '#ffe2fa'] };
P['cogumelo-luz'] = (x) => {
  const k = kit(x), { t, H } = k, r = (BRILHOS[String(x.spawn.cor ?? '')] ?? BRILHOS.azul).map(hex), pe: Rampa = rampa('#8c94b0', '#ccd4e4', '#f4f8ff');
  t.esfera(8, H - 3, 7, 2.4, k.ped);
  for (const [cx, base, alt, rx, ry] of [[4, H - 3, 5, 3.4, 2.4], [12, H - 3, 4, 3, 2], [8, H - 2, 8, 4.6, 3.4]] as const) {
    t.ret(cx - 1, base - alt, 2, alt, pe[1]); t.ret(cx, base - alt, 1, alt, pe[0]);
    for (let j = -Math.ceil(ry); j <= 1; j++) for (let i = -Math.ceil(rx); i <= Math.ceil(rx); i++) { const d = (i / rx) ** 2 + (j / ry) ** 2; if (j <= 0 ? d <= 1.05 : Math.abs(i) <= rx - 1) t.p(cx + i, base - alt + j, j === 1 ? r[0] : i + j < -rx * 0.45 ? r[2] : i > rx * 0.55 ? r[0] : r[1]); }
    t.p(cx + 1, base - alt - 1, r[2]);
  }
  return fim(k, { sombra: 'nenhuma', luzes: [[8, H - 8, 22]] });
};
P.estalagmites = (x) => {
  const k = kit(x), { t, H } = k, r = k.ped;
  const cone = (cx: number, base: number, alt: number, l: number) => { for (let j = 0; j < alt; j++) { const u = j / alt, m = l * (1 - u) ** 0.75; for (let i = -Math.round(m); i <= Math.round(m); i++) t.p(cx + i, base - j, i < -m * 0.35 ? r[2] : i > m * 0.4 || (j + cx) % 5 === 0 ? r[0] : r[1]); } };
  const v = ruido(x.spawn.x, x.spawn.y, 96) % 3; t.esfera(8, H - 3, 7, 2.6, r);
  cone(v === 1 ? 9 : 7, H - 4, [22, 25, 18][v], 3.4); cone(v === 1 ? 4 : 12, H - 3, [13, 11, 15][v], 2.6); cone(v === 2 ? 3 : v ? 13 : 3, H - 2, [8, 9, 10][v], 2);
  return fim(k, { sombra: 'elipse' });
};
P.poca = (x) => {
  const k = kit(x), { t } = k, fundo = hex('#1c4a68'), agua = hex('#2e7496'), claro = hex('#7cc4dc'), v = ruido(x.spawn.x, x.spawn.y, 97) % 2;
  t.elipse(v ? 14 : 17, 9, 12, 4.6, fundo); t.elipse(v ? 22 : 9, 10, 7, 3.4, fundo); t.elipse(v ? 14 : 17, 9.6, 10.6, 3.6, agua); t.elipse(v ? 22 : 9, 10.6, 5.8, 2.6, agua);
  for (const [a, b, w] of [[9, 8, 5], [17, 11, 4], [22, 9, 3]] as const) t.ret(a + v * 2, b, w, 1, claro);
  t.p(12, 7, hex('#e8fbff')); t.p(24, 10, hex('#e8fbff'));
  return { img: t.img, sombra: 'nenhuma' };
};

/* ------------------------------ fundo do mar ------------------------------ */
P.algas = (x) => quatro(x, (k, f) => {
  const { t, H } = k, r = ['#125848', '#23905c', '#74d070'].map(hex), s = ruido(x.spawn.x, x.spawn.y, 98) % 4;
  for (const [i, [cx, alt]] of ([[3, 17], [6, 25], [9, 21], [12, 27], [14, 14]] as const).entries()) for (let j = 0; j < alt; j++) {
    const u = j / alt, on = Math.sin(j * 0.34 + i * 1.3 + ((f + s) * Math.PI) / 2) * 1.9 * u, px = cx + Math.round(on), y = H - 3 - j;
    t.p(px, y, r[1]); if (j < alt - 2) t.p(px + 1, y, r[0]); if ((j + i) % 4 === 0 && j > 2) t.p(px + ((j >> 2) % 2 ? -1 : 2), y, r[2]); if (j > alt - 4) t.p(px, y, r[2]);
  }
  t.esfera(8, H - 3, 7, 2.2, k.ped);
}, { sombra: 'nenhuma' });
P.anemona = (x) => { const r = cor(x); return quatro(x, (k, f) => {
  const { t, H } = k; t.esfera(8, H - 4, 5.6, 3, [r[0], r[0], r[1]]);
  for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.06 + (i / 8) * 0.88), l = i % 2 ? 9 : 7.4, on = Math.sin(i * 1.7 + (f * Math.PI) / 2) * 0.9; for (let j = 2; j < l; j++) t.p(8 + Math.cos(a) * j * 0.85 + (on * j) / l, H - 5 + Math.sin(a) * j, j > l - 2 ? r[2] : j % 3 ? r[1] : r[0]); }
}, { sombra: 'nenhuma' }); };
P.esponja = (x) => {
  const k = kit(x), { t, H } = k, r = cor(x, 'amarela');
  for (const [cx, alt, l] of [[4, 13, 2], [12, 16, 2], [8, 23, 3]] as const) {
    for (let j = 0; j < alt; j++) for (let i = -l; i <= l; i++) t.p(cx + i, H - 3 - j, i === -l ? r[2] : i >= l - 0 ? r[0] : (i * 2 + j * 3 + cx) % 7 === 0 ? r[0] : r[1]);
    t.elipse(cx, H - 3 - alt, l, 1, r[2]); t.ret(cx - l + 1, H - 3 - alt, l * 2 - 1, 1, r[0]);
  }
  t.esfera(8, H - 3, 7, 2.2, k.ped);
  return fim(k, { sombra: 'elipse' });
};
P.naufragio = (x) => {
  const k = kit(x), { t, W, H } = k, m = ['#33261f', '#574030', '#7d5f44', '#a88a62'].map(hex), limo = ['#1e6a50', '#3fa468'].map(hex), breu = hex('#141822');
  const topo = (i: number) => Math.round(H - 33 + 13 * Math.sin((Math.PI * i) / (W - 6)) ** 1.3 - (i > W - 26 ? (i - W + 26) * 0.42 : 0)), base = (i: number) => H - 3 - Math.round(i < 16 ? (16 - i) ** 2 / 26 : i > W - 30 ? (i - W + 30) ** 2 / 34 : 0);
  // mastro partido, inclinado, com um trapo de vela
  for (let j = 0; j < 34; j++) t.ret(Math.round(33 + j * 0.34), H - 20 - j, 3, 1, m[1 + (j % 7 ? 0 : 1)]), t.p(Math.round(33 + j * 0.34), H - 20 - j, m[3]);
  t.linha(36, H - 44, 58, H - 40, m[1], 2); for (let i = 0; i < 17; i++) for (let j = 0; j < 9 + ((i * 5) % 6); j++) if ((i * 3 + j * 5) % 23) t.p(39 + i, H - 42 + Math.round(i * 0.18) + j, j < 2 ? hex('#cfd8d8') : (i + j) % 5 ? hex('#9cb0b4') : hex('#6c8890'));
  for (let i = 3; i < W - 3; i++) for (let y = topo(i); y <= base(i); y++) {
    const d = y - topo(i), tabua = d % 5, furo = Math.hypot((i - 30) / 15, (y - H + 17) / 8) < 1 + Math.sin(i * 1.9) * 0.12, furo2 = Math.hypot((i - 70) / 5, (y - H + 15) / 4) < 1;
    let c = d < 2 ? m[3] : tabua === 4 ? m[0] : tabua === 0 ? m[2] : (i * 7 + (d / 5 | 0) * 13) % 31 === 0 ? m[0] : m[d > 18 ? 1 : 2 - ((i + d) % 9 === 0 ? 1 : 0)];
    if (furo) c = i % 8 < 2 ? (i % 8 ? m[1] : m[2]) : breu; else if (furo2) c = breu;
    if (!furo && d > 1 && ruido(i >> 2, y >> 1, 99) % 7 === 0) c = limo[(i + y) % 3 ? 0 : 1];
    t.p(i, y, c);
  }
  for (let i = 8; i < W - 8; i += 11) { const h = 4 + ((i * 3) % 5); for (let j = 0; j < h; j++) t.p(i + Math.round(Math.sin(j)), topo(i) + 1 + j, limo[j % 2]); }
  for (let i = 2; i < W - 2; i++) { const h = 2 + Math.round(1.6 + Math.sin(i * 0.31) * 1.6); t.ret(i, H - h, 1, h - 1, (i + h) % 5 ? k.c('S') : k.c('s')); } // areia acumulada
  return fim(k, { sombra: 'elipse' });
};
