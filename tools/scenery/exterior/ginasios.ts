/**
 * Fachadas temáticas dos 16 ginásios (`{ o: 'ginasio', tema: 'vento' }` no spawn da cidade; ver P.ginasio em objetos.ts).
 * Todas cabem no mesmo rodapé (96 × 112 px) e repetem três sinais: a medalha redonda de aro dourado sobre a entrada,
 * o par de estandartes na cor do ginásio e a porta dupla com degrau, no tile da porta (centro em x = 56).
 */
import { VAZIO, hex } from '../../pixel/tile';
import type { Rampa } from './pintor';
import { chamine, fim, janela, lampiao, parede, porta, rampa, tabuado, telhado, tijolo, type K, type ObjetoPintado } from './objetos';

type Fachada = (k: K, tema: Rampa) => ObjetoPintado;
/** eixo da entrada e topo da parede */
const CX = 56, YP = 65;

/* ------------------------------ peças comuns ------------------------------ */
/** desenhos 7×7 das medalhas */
const SIMBOLO: Record<string, string[]> = {
  vento: ['.####..', '#....#.', '..##.#.', '....#..', '#####.#', '......#', '..####.'],
  inseto: ['#.....#', '.#.#.#.', '..###..', '###.###', '###.###', '.##.##.', '..#.#..'],
  rio: ['...#...', '..###..', '..###..', '.#####.', '.##.##.', '.#.###.', '..###..'],
  encanto: ['...##..', '..##...', '.##...#', '.##..##', '.##....', '..####.', '...##..'],
  trovao: ['....##.', '...##..', '..##...', '.#####.', '...##..', '..##...', '..#....'],
  assombro: ['..###..', '.#####.', '#.##.##', '#.##.##', '#######', '#######', '#.#.#.#'],
  ferro: ['..#.#..', '.#####.', '##...##', '.#...#.', '##...##', '.#####.', '..#.#..'],
  mata: ['....###', '..#####', '.###.##', '.##.###', '.#.###.', '.####..', '#......'],
  terra: ['#.....#', '##...##', '.#####.', '..###..', '.#.#.#.', '..###..', '...#...'],
  pedra: ['...#...', '..###..', '.##.##.', '##...##', '.##.##.', '..###..', '...#...'],
  brasa: ['...#...', '..##...', '..###.#', '.#####.', '.##.##.', '.#...#.', '..###..'],
  ginga: ['.####..', '#...##.', '#....#.', '#...##.', '#..####', '.#.####', '..#.##.'],
  veneno: ['.#...#.', '.##.##.', '..###..', '#.###.#', '.#.#.#.', '..#.#..', '.#...#.'],
  geada: ['...#...', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '...#...'],
  mente: ['..###..', '.#...#.', '#..#..#', '#.###.#', '#..#..#', '.#...#.', '..###..'],
  lenda: ['...#...', '..###..', '.#.#.#.', '##.#.##', '.#.#.#.', '..###..', '...#...'],
};
/** medalha do ginásio: aro dourado, fundo na cor do tema, desenho claro */
function medalha(k: K, cx: number, cy: number, tema: Rampa, nome: string, cor = k.br) {
  const { t } = k; t.elipse(cx, cy, 9, 9, hex('#8a5a14')); t.elipse(cx, cy, 8, 8, hex('#f0bc3c')); t.elipse(cx - 1, cy - 1, 6.6, 6.6, hex('#ffe690')); t.elipse(cx, cy, 6.6, 6.6, tema[0]); t.elipse(cx, cy, 6, 6, tema[1]);
  SIMBOLO[nome].forEach((l, j) => { for (let i = 0; i < 7; i++) if (l[i] === '#') { t.p(cx - 3 + i, cy - 3 + j, cor); } });
}
/** estandartes dos dois lados da porta */
function estandartes(k: K, tema: Rampa, y: number, alt = 20, d = 17) {
  for (const x of [CX - d - 4, CX + d - 3]) { const { t } = k; t.ret(x - 1, y, 9, 1, hex('#f0bc3c')); t.ret(x, y + 1, 7, alt, tema[1]); t.ret(x, y + 1, 1, alt, tema[2]); t.ret(x + 5, y + 1, 2, alt, tema[0]); for (let i = 0; i < 3; i++) { t.ret(x + i, y + alt + 1 + i, 7 - i * 2, 1, tema[i ? 0 : 1]); } t.ret(x + 2, y + 5, 3, 3, k.br); t.p(x + 3, y + 9, k.br); }
}
/** porta dupla no tile da porta, com degraus largos */
function entrada(k: K, r: Rampa, arco = true) {
  const { t, H } = k; porta(k, CX - 7, H - 25, 14, 22, r, arco);
  t.ret(CX - 12, H - 4, 24, 2, k.ped[2]); t.ret(CX - 14, H - 2, 28, 2, k.ped[1]); t.ret(CX - 14, H - 1, 28, 1, k.ped[0]);
}
/** meia-cúpula com a base em y */
function cupula(k: K, cx: number, y: number, rx: number, ry: number, cor: (f: number, j: number, x: number) => number) {
  for (let j = 0; j < ry; j++) { const m = Math.round(rx * Math.sqrt(1 - ((ry - j) / ry) ** 2)); for (let x = -m; x < m; x++) k.t.p(cx + x, y - ry + j, cor((x + m) / Math.max(1, m * 2 - 1), j, x)); }
}
const tom = (r: Rampa, f: number) => r[f < 0.2 ? 2 : f > 0.72 ? 0 : 1];
/** empena triangular de base 2·m */
function empena(k: K, cx: number, y: number, m: number, alt: number, r: Rampa, borda: Rampa) {
  for (let j = 0; j < alt; j++) { const w = Math.round((m * (j + 1)) / alt); k.t.ret(cx - w, y + j, w * 2, 1, r[1]); k.t.ret(cx - w - 1, y + j, 3, 1, borda[2]); k.t.ret(cx + w - 2, y + j, 3, 1, borda[0]); }
  k.t.ret(cx - m - 1, y + alt, m * 2 + 2, 2, borda[1]); k.t.ret(cx - m - 1, y + alt, m * 2 + 2, 1, borda[2]); k.t.ret(cx - m - 1, y + alt + 2, m * 2 + 2, 1, borda[0]);
}
function pilar(k: K, x: number, y: number, w: number, h: number, r: Rampa) { const { t } = k; t.ret(x, y, w, h, r[1]); t.ret(x, y, 1, h, r[2]); t.ret(x + w - 2, y, 2, h, r[0]); t.ret(x - 1, y, w + 2, 2, r[2]); t.ret(x - 1, y + h - 3, w + 2, 3, r[0]); }
function torre(k: K, x: number, y: number, w: number, r: Rampa) { for (let i = 0; i < w; i++) k.t.ret(x + i, y, 1, k.H - 1 - y, tom(r, i / (w - 1))); }
function chama(k: K, cx: number, y: number, a: number) { const cs = [k.c('X'), k.c('o'), k.luz]; for (let j = 0; j < a; j++) { const u = j / a, w = (1 - u) * a * 0.42 + (j < 2 ? -1 : 0), d = Math.round(Math.sin(j * 1.1) * u * 1.6); for (let i = -Math.round(w); i <= Math.round(w); i++) k.t.p(cx + i + d, y - j, Math.abs(i) > w * 0.62 ? cs[0] : u > 0.45 || Math.abs(i) > w * 0.3 ? cs[1] : cs[2]); } }
/** cobertura de neve: os primeiros pixels de cada coluna da silhueta, com pontas irregulares */
function nevar(k: K, x0 = 0, x1 = k.W, prof = 4) {
  if (!k.neve) return;
  for (let x = x0; x < x1; x++) { let y = 0; while (y < k.H && k.t.get(x, y) === VAZIO) y++; if (y > k.H - 46) continue; const n = prof + ((x * 5) % 7 < 3 ? 2 : 0) + (x % 9 === 4 ? 2 : 0); for (let j = 0; j < n; j++) if (k.t.get(x, y + j) !== VAZIO) k.t.p(x, y + j, j === n - 1 ? hex('#b9c6e6') : j > n - 3 ? hex('#e8f0ff') : k.br); }
}
const luzes = (...extra: [number, number, number][]): Partial<ObjetoPintado> => ({ luzes: [[CX, 106, 22], ...extra] });
const varal = (k: K, x0: number, y0: number, x1: number, y1: number, flecha: number) => { const cs = [k.c('X'), k.luz, k.c('v'), k.det[2], k.br]; let n = 0; for (let x = x0; x <= x1; x++) { const u = (x - x0) / (x1 - x0), y = Math.round(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * flecha); k.t.p(x, y, k.k); if ((x - x0) % 5 === 2) { const c = cs[n++ % cs.length]; k.t.ret(x - 1, y + 1, 3, 3, c); k.t.p(x - 1, y + 4, c); k.t.p(x + 1, y + 4, c); } } };

/* ------------------------------ as fachadas ------------------------------ */
export const FACHADAS: Record<string, Fachada> = {
  /** 1 · Vila Caiçara: barracão de praia caiado, vela de saveiro na entrada e cata-vento na torre */
  vento(k, tema) {
    const { t, W, H } = k, cal = rampa('#a8bccc', '#e4eef0', '#ffffff');
    tabuado(k, 20, YP, W - 23, 46, cal, true); t.ret(20, H - 8, W - 23, 7, tema[1]); t.ret(20, H - 8, W - 23, 1, tema[2]); t.ret(20, H - 2, W - 23, 1, tema[0]);
    telhado(k, 17, YP - 25, W - 17, 28, tema, { estilo: 'zinco', recuo: 5 });
    torre(k, 3, 34, 20, cal); for (let y = 42; y < H - 8; y += 14) { t.ret(3, y, 20, 6, tema[1]); t.ret(3, y, 4, 6, tema[2]); t.ret(17, y, 6, 6, tema[0]); }
    t.ret(1, 31, 24, 4, k.mad[1]); t.ret(1, 31, 24, 1, k.mad[2]);
    // pás do cata-vento
    for (let y = -18; y <= 18; y++) for (let x = -13; x <= 18; x++) for (let q = 0; q < 4; q++) { const a = (q * Math.PI) / 2 + 0.4, d = x * Math.cos(a) + y * Math.sin(a), e = -x * Math.sin(a) + y * Math.cos(a); if (d < 2 || d > 17 || e < -0.6 || e > (d > 5 ? 5.4 : 0.8)) continue; t.p(13 + x, 19 + y, e < 0.7 ? k.mad[0] : d > 15.6 || e > 4.4 ? tema[1] : k.br); }
    t.elipse(13, 19, 2.4, 2.4, k.luz); t.ret(12, 22, 3, 9, k.mad[1]);
    janela(k, 8, 82, 9, 11, k.det, { arco: true });
    // vela inflada sobre a porta
    for (let x = -29; x < 29; x++) { const u = (x + 29) / 58, y0 = Math.max(0, Math.round((Math.abs(x + 0.5) - 3) / 0.95)), y1 = 24 + Math.round(Math.sin(u * Math.PI) * 4); for (let y = y0; y < y1; y++) { const listra = Math.floor(Math.abs(x + 0.5) / Math.max(4, (y + 5) * 0.34)) % 2 === 1; t.p(CX + x, 44 + y, listra ? tema[x > 0 ? 0 : 1] : x > 15 ? cal[0] : k.br); } }
    t.ret(CX - 1, 34, 2, 12, k.mad[1]); for (let i = 0; i < 9; i++) t.ret(CX + 1 + i, 34 + Math.round(Math.sin(i / 2)), 1, 4, k.c('X'));
    medalha(k, CX, 62, tema, 'vento'); entrada(k, tema); estandartes(k, tema, 80, 15); janela(k, 82, 82, 7, 10, k.det, { arco: true });
    return fim(k, luzes());
  },
  /** 2 · Bosque Alto: casa de toras debaixo de uma carapaça de joaninha com antenas */
  inseto(k, tema) {
    const { t, W, H } = k; tabuado(k, 4, YP - 2, W - 8, 48, k.mad); for (const x of [4, 28, 80, W - 8]) pilar(k, x, YP - 2, 5, 48, k.mad);
    const c = 48; cupula(k, c, YP + 2, 47, 42, (f, j, x) => (Math.abs(x + 8) < 1 && j > 3 ? tema[0] : j > 39 ? tema[0] : f < 0.18 || (j < 9 && f < 0.6) ? tema[2] : f > 0.8 ? tema[0] : (x * 3 + j * 5) % 23 === 0 ? tema[0] : tema[1]));
    for (const [x, y, r] of [[22, 44, 5], [14, 57, 4], [80, 48, 5], [70, 36, 4], [32, 32, 4], [86, 60, 3]]) { t.elipse(x, y, r, r * 0.9, k.k); t.p(x - 1, y - 2, tema[2]); }
    // cabeça e antenas sobre a entrada
    t.linha(CX - 4, 26, CX - 12, 8, k.k, 2); t.linha(CX + 4, 26, CX + 12, 8, k.k, 2); t.elipse(CX - 12, 7, 2.6, 2.6, k.luz); t.elipse(CX + 12, 7, 2.6, 2.6, k.luz);
    cupula(k, CX, 34, 13, 14, (f) => (f < 0.3 ? hex('#5a5470') : hex('#3a3450'))); t.elipse(CX - 6, 27, 2.6, 3, k.br); t.elipse(CX + 6, 27, 2.6, 3, k.br); t.p(CX - 5, 28, k.k); t.p(CX + 5, 28, k.k);
    // favos no lugar das janelas
    for (const [x, y] of [[16, 82], [21, 90], [11, 90], [16, 98], [88, 84], [88, 94]]) { t.elipse(x, y, 3.6, 3.6, hex('#8a5a14')); t.elipse(x, y, 2.5, 2.5, k.luz); }
    medalha(k, CX, 60, tema, 'inseto', k.k); entrada(k, tema); estandartes(k, tema, 76, 17); t.ret(5, H - 4, 28, 3, k.c('v')); t.ret(80, H - 4, 11, 3, k.c('v'));
    return fim(k, luzes([16, 90, 10]));
  },
  /** 3 · Porto Sereia: casa das eclusas, azulejo e escotilhas, com a queda d'água da comporta */
  rio(k, tema) {
    const { t, W, H } = k, ag: Rampa = [hex('#2c7cc4'), hex('#5cb8ec'), hex('#c8f0fc')];
    parede(k, 24, YP, W - 27, 46, k.par); for (let y = H - 14; y < H - 1; y++) for (let x = 24; x < W - 3; x++) { const o = Math.sin((x + 2) / 3.2) * 2.2; if (y > H - 11 + o) t.p(x, y, y < H - 9 + o ? k.br : tema[y > H - 5 + o ? 0 : 1]); }
    telhado(k, 21, YP - 27, W - 21, 30, tema, { recuo: 5 });
    // torre da comporta com água caindo na bacia
    parede(k, 2, 30, 24, 81, k.ped); for (let y = 36; y < H; y += 8) t.ret(2, y, 24, 1, k.ped[0]); t.ret(0, 26, 28, 5, k.ped[2]); t.ret(0, 30, 28, 1, k.ped[0]); for (let x = 1; x < 28; x += 7) t.ret(x, 21, 4, 5, k.ped[1]);
    t.ret(6, 42, 16, 9, k.k); t.ret(6, 40, 16, 2, k.met[2]); for (let y = 46; y < H - 6; y++) for (let x = 8; x < 20; x++) t.p(x, y, x % 4 === 0 ? ag[0] : (y * 3 + x * 5) % 11 < 3 ? ag[2] : ag[1]);
    t.ret(3, H - 10, 22, 9, k.ped[1]); t.ret(3, H - 10, 22, 1, k.ped[2]); t.ret(5, H - 9, 18, 4, ag[1]); for (let x = 6; x < 22; x += 3) t.ret(x, H - 10 + (x % 2), 2, 2, k.br);
    // roda de leme em volta da medalha
    empena(k, CX, 38, 24, 25, k.par, tema); for (let a = 0; a < 8; a++) t.linha(CX, 54, CX + Math.cos((a * Math.PI) / 4) * 13, 54 + Math.sin((a * Math.PI) / 4) * 13, k.mad[a % 2 ? 1 : 0], 2);
    medalha(k, CX, 54, tema, 'rio'); entrada(k, tema); estandartes(k, tema, 72, 16);
    t.elipse(86, 82, 5.5, 5.5, k.mad[0]); t.elipse(86, 82, 4, 4, k.vidro); t.p(84, 80, k.br); t.p(85, 80, k.br);
    return fim(k, luzes());
  },
  /** 4 · Cidade Coral: palacete rosa de cúpulas gêmeas com barrado de renda e a lua no alto */
  encanto(k, tema) {
    const { t, W, H } = k, rosa = rampa('#c084a8', '#f8d0e0', '#fff0f6');
    parede(k, 4, YP - 4, W - 8, 50, rosa); for (const x of [4, 33, 75, W - 9]) pilar(k, x, YP - 2, 5, 47, k.par);
    for (const [cx, rx, ry] of [[19, 16, 26], [87, 8, 15]]) { cupula(k, cx, YP - 3, rx, ry, (f) => tom(tema, f)); t.ret(cx - rx, YP - 3, rx * 2, 2, hex('#f0bc3c')); t.ret(cx - 1, YP - 9 - ry, 2, 7, hex('#f0bc3c')); t.elipse(cx, YP - 9 - ry, 2, 2, k.luz); }
    parede(k, CX - 21, 42, 42, 24, rosa); cupula(k, CX, 43, 22, 24, (f, j) => (j % 7 === 6 ? tema[0] : tom(tema, f))); t.ret(CX - 23, 42, 46, 3, hex('#f0bc3c')); t.ret(CX - 23, 44, 46, 1, hex('#8a5a14'));
    t.elipse(CX, 11, 5.5, 5.5, k.luz); t.elipse(CX + 2.5, 9.5, 4.5, 4.5, VAZIO); t.ret(CX - 1, 16, 2, 4, hex('#f0bc3c'));
    // renda: bicos com furinhos
    for (let x = 2; x < W - 2; x++) { const u = x % 8, a = [2, 4, 5, 6, 6, 5, 4, 2][u]; for (let j = 0; j < a; j++) t.p(x, YP - 1 + j, (u === 3 || u === 4) && j === 3 ? tema[1] : k.br); }
    janela(k, 14, 79, 10, 14, tema, { arco: true }); janela(k, 82, 80, 6, 12, tema, { arco: true });
    medalha(k, CX, 57, tema, 'encanto'); entrada(k, tema); estandartes(k, tema, 74, 17, 15); t.ret(4, H - 5, 40, 4, k.ped[2]); t.ret(70, H - 5, W - 74, 4, k.ped[2]);
    return fim(k, luzes([CX, 12, 12]));
  },
  /** 5 · Ilha do Farol: oficina do faroleiro, torre listrada com a lâmpada acesa e bobinas no telhado */
  trovao(k, tema) {
    const { t, W, H } = k, preto = rampa('#1c1c2c', '#34344c', '#54546c');
    tijolo(k, 24, YP, W - 27, 46, k.par); telhado(k, 21, YP - 22, W - 21, 25, k.met, { estilo: 'zinco', recuo: 4 });
    for (let y = 26; y < H - 1; y++) { const m = Math.round(9 + ((y - 26) / 86) * 3), fx = Math.floor((y + 0) / 12) % 2 ? tema : preto; for (let i = -m; i <= m; i++) t.p(13 + i, y, tom(fx, (i + m) / (m * 2))); }
    t.ret(0, 24, 27, 3, k.met[1]); t.ret(0, 24, 27, 1, k.met[2]); t.ret(5, 11, 17, 13, preto[0]); t.ret(6, 12, 15, 11, k.luz); t.ret(12, 12, 3, 11, k.br); t.ret(9, 12, 1, 11, preto[1]); t.ret(17, 12, 1, 11, preto[1]); for (let j = 0; j < 6; j++) t.ret(5 + j, 10 - j, 17 - j * 2, 1, tema[j > 3 ? 2 : 1]); t.ret(13, 0, 1, 5, k.met[2]);
    // bobinas e cabos
    for (const x of [36, 78]) { for (let j = 0; j < 20; j++) t.ret(x - 3, 26 + j, 7, 1, j % 4 === 3 ? hex('#6c2c1c') : j % 4 === 0 ? hex('#f4b880') : hex('#c8683c')); t.esfera(x, 21, 5.5, 5, [k.met[0], k.met[1], k.met[2], k.br]); }
    for (const [x, y] of [[42, 20], [46, 17], [49, 22], [53, 18], [57, 22], [61, 17], [65, 21], [69, 18], [72, 20]]) { t.ret(x, y, 3, 2, k.luz); t.p(x + 1, y + 2, tema[1]); }
    empena(k, CX, 44, 22, 20, preto, tema); medalha(k, CX, 57, preto, 'trovao', k.luz); entrada(k, tema); estandartes(k, tema, 73, 17);
    for (let i = 24; i < W - 3; i++) { t.p(i, H - 5, k.k); for (let j = 0; j < 4; j++) t.p(i, H - 5 + j, Math.floor((i + j) / 5) % 2 ? tema[1] : preto[0]); }
    entrada(k, tema); janela(k, 83, 82, 7, 10, k.met); lampiao(k, 27, 84);
    return fim(k, luzes([13, 17, 26]));
  },
  /** 6 · Serra Fumaça: casarão dos causos, telhado pontudo e torto, janelas que parecem olhos */
  assombro(k, tema) {
    const { t, W, H } = k, vel = rampa('#4c4460', '#746c8c', '#9c94b0');
    tabuado(k, 5, YP - 6, W - 10, 52, vel, true);
    const ponta = (cx: number, base: number, m: number, alt: number, torto: number) => { for (let j = 0; j < alt; j++) { const u = j / alt, w = Math.round(m * Math.pow(u, 1.35)) + 1, d = Math.round(torto * (1 - u) * (1 - u)); for (let i = -w; i < w; i++) t.p(cx + d + i, base - alt + j, j % 5 === 4 ? tema[0] : i < -w * 0.4 ? tema[2] : i > w * 0.45 ? tema[0] : tema[1]); } t.ret(cx - m - 2, base, m * 2 + 4, 2, tema[0]); };
    telhado(k, 1, YP - 24, W - 2, 21, tema, { recuo: 6 });
    parede(k, 7, 42, 20, 24, vel); ponta(17, 42, 13, 27, 5);
    parede(k, 82, 50, 10, 14, vel); ponta(87, 50, 7, 22, -4);
    parede(k, CX - 17, 46, 34, 20, vel); ponta(CX, 47, 21, 32, -6);
    // janelas acesas em meia-lua e tábuas pregadas
    for (const s of [-1, 1]) for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) if (j > (s < 0 ? i : 8 - i) * 0.55) t.p((s < 0 ? 10 : 14) + i, 48 + j, k.luz);
    janela(k, 12, 78, 10, 14, vel, { arco: true }); t.linha(9, 82, 25, 88, k.mad[1], 2); t.linha(9, 90, 25, 84, k.mad[2], 2);
    janela(k, 82, 80, 8, 12, vel, { arco: true });
    // morcegos
    for (const [x, y] of [[34, 21], [77, 20], [70, 26]]) { t.ret(x, y, 2, 2, k.k); for (const [dx, dy] of [[-1, 0], [-2, -1], [-3, 0], [2, 0], [3, -1], [4, 0]]) t.p(x + dx, y + dy, k.k); }
    medalha(k, CX, 57, tema, 'assombro'); entrada(k, tema); estandartes(k, tema, 74, 17); lampiao(k, 32, 98); lampiao(k, 78, 98); void H;
    return fim(k, luzes([17, 52, 12]));
  },
  /** 7 · Vila Ferrugem: fábrica de tijolo com telhado dente de serra, chaminé e engrenagem na entrada */
  ferro(k, tema) {
    const { t, W, H } = k, aviso = [hex('#e8b424'), hex('#2c2c34')];
    for (let j = 0; j < 84; j++) for (let i = 0; i < 13; i++) t.p(5 + i, 12 + j, j % 16 < 4 ? k.par[i < 3 ? 2 : i > 9 ? 0 : 1] : k.tel[i < 3 ? 2 : i > 9 ? 0 : 1]); t.ret(3, 9, 17, 4, tema[1]); t.ret(3, 9, 17, 1, tema[2]);
    tijolo(k, 3, YP - 4, W - 6, 50, k.tel);
    for (let s = 0; s < 4; s++) for (let j = 0; j < 18; j++) { const x = 21 + s * 18; t.ret(x, YP - 22 + j, j + 1, 1, tema[1]); t.p(x + j, YP - 22 + j, tema[2]); t.ret(x, YP - 22 + j, 2, 1, tema[0]); if (j > 6 && j < 16) t.ret(x + 3, YP - 22 + j, Math.max(1, j - 7), 1, k.vidro); }
    t.ret(1, YP - 5, W - 2, 5, tema[1]); t.ret(1, YP - 5, W - 2, 1, tema[2]); t.ret(1, YP - 1, W - 2, 1, tema[0]); for (let x = 5; x < W - 4; x += 6) t.p(x, YP - 3, tema[0]);
    // engrenagem grande
    for (let y = -20; y <= 20; y++) for (let x = -20; x <= 20; x++) { const d = Math.hypot(x, y), a = Math.atan2(y, x); if (d > 19 || (d > 15 && Math.floor(((a + 7) / (Math.PI * 2)) * 24) % 2)) continue; t.p(CX + x, 56 + y, d > 13 && d < 14 ? tema[0] : x + y < -8 ? tema[2] : x + y > 12 ? tema[0] : tema[1]); }
    medalha(k, CX, 56, k.det, 'ferro');
    // portão com faixa de aviso
    for (let x = CX - 14; x < CX + 14; x++) for (let y = 78; y < 83; y++) t.p(x, y, aviso[Math.floor((x + y) / 4) % 2]); t.ret(CX - 14, 83, 28, 1, k.k);
    entrada(k, tema, false); estandartes(k, k.det2, 76, 17, 21);
    for (const x of [8, 82]) { t.ret(x, 76, 11, 14, tema[0]); t.ret(x + 1, 77, 9, 12, k.vidro); t.ret(x + 5, 77, 1, 12, tema[0]); t.ret(x + 1, 82, 9, 1, tema[0]); }
    t.ret(3, H - 6, 34, 5, k.ped[1]); t.ret(77, H - 6, W - 80, 5, k.ped[1]); t.ret(3, H - 6, 34, 1, k.ped[2]); t.ret(77, H - 6, W - 80, 1, k.ped[2]);
    return fim(k, luzes([14, 83, 10], [88, 83, 10]));
  },
  /** 8 · Vila Buriti: estufa de vidro com plantas aparecendo, base de pedra e trepadeira */
  mata(k, tema) {
    const { t, W, H } = k, fl = ['e', 'v', 'V'].map((c) => k.c(c)), vid = [hex('#5cb0b0'), hex('#a4e0d4'), hex('#dcf8ec')];
    parede(k, 3, 78, W - 6, 33, k.ped); for (let y = 86; y < H; y += 8) t.ret(3, y, W - 6, 1, k.ped[0]);
    const estufa = (cx: number, y: number, rx: number, ry: number) => { cupula(k, cx, y, rx, ry, (f, j, x) => { const folha = Math.sin(x * 0.55) * 5 + Math.sin(x * 0.23 + 2) * 6 + ry * 0.52; return (x + 80) % 10 === 0 || j % 12 === 11 ? tema[f < 0.4 ? 2 : 1] : (x - j + 200) % 26 < 3 ? vid[2] : j > folha ? fl[(x * 3 + j * 5) % 7 < 2 ? 2 : (x * 5 + j) % 5 === 0 ? 0 : 1] : f > 0.8 ? vid[0] : vid[1]; }); };
    t.ret(5, 58, 30, 20, vid[1]); estufa(20, 79, 17, 36); estufa(84, 79, 11, 26); estufa(CX, 72, 27, 58);
    for (const [cx, y, rx] of [[20, 79, 17], [84, 79, 10], [CX, 72, 27]]) { t.ret(cx - rx - 1, y - 2, rx * 2 + 2, 3, tema[1]); t.ret(cx - rx - 1, y - 2, rx * 2 + 2, 1, tema[2]); t.ret(cx - rx - 1, y, rx * 2 + 2, 1, tema[0]); }
    parede(k, CX - 26, 73, 52, 38, k.ped); t.ret(CX - 27, 71, 54, 3, k.ped[2]);
    for (let j = 0; j < 7; j++) t.ret(CX - 2, 8 + j, 4, 1, tema[j < 2 ? 2 : 1]); t.elipse(CX, 7, 3, 3, fl[2]);
    // flores e trepadeira pela pedra
    for (const [x, y0, a] of [[6, 79, 20], [11, 79, 12], [16, 79, 25], [90, 79, 22], [85, 79, 12], [34, 74, 12], [78, 74, 14]]) for (let j = 0; j < a; j++) { const u = x + Math.round(Math.sin(j / 2.4)); t.ret(u, y0 + j, 2, 1, fl[j % 3 === 0 ? 0 : 1]); if (j % 3 === 1) t.p(u - 1, y0 + j, fl[2]); if (j % 7 === 5) t.ret(u, y0 + j, 2, 2, k.c('p')); }
    medalha(k, CX, 66, tema, 'mata'); entrada(k, tema); estandartes(k, tema, 78, 15);
    return fim(k, luzes([CX, 40, 24], [20, 62, 14]));
  },
  /** 9 · Pantanal Grande: galpão de peão com telhado quebrado, chifres sobre a porteira e silo */
  terra(k, tema) {
    const { t, W, H } = k, osso = [hex('#b89c78'), hex('#f0e4c8'), k.br], verm = rampa('#7a2c20', '#b04830', '#dc7850');
    for (let y = 28; y < H - 1; y++) for (let i = 0; i < 20; i++) t.p(2 + i, y, y % 12 < 2 ? k.met[0] : tom(k.met, i / 19)); cupula(k, 12, 29, 11, 13, (f) => tom(verm, f)); t.ret(1, 28, 22, 2, k.met[0]);
    tabuado(k, 22, 54, W - 25, 57, verm, true);
    // telhado de duas quedas, visto de frente
    for (let j = 0; j < 40; j++) { const m = j < 16 ? 8 + j * 1.5 : 32 + (j - 16) * 0.28; for (let i = -m; i < m; i++) { if (j > 7 && Math.abs(i) < m - 7) { t.p(58 + i, 26 + j, (i + 80) % 5 === 0 ? verm[0] : verm[1]); continue; } t.p(58 + i, 26 + j, j < 2 || i < -m + 2 ? k.tel[2] : i > m - 3 || Math.abs(Math.abs(i) - (m - 7)) < 1 ? k.tel[0] : k.tel[1]); } }
    // palheiro com feno
    t.ret(CX - 7, 36, 14, 11, verm[0]); t.ret(CX - 6, 37, 12, 9, k.k); for (let x = 0; x < 12; x++) for (let y = 0; y < 5 + (x % 3); y++) t.p(CX - 6 + x, 45 - y, (x * 3 + y) % 4 ? hex('#e8c050') : hex('#b88828'));
    // travessas em X
    for (const x of [25, 79]) { t.ret(x, 72, 13, 38, k.br); t.ret(x + 1, 73, 11, 36, verm[1]); t.linha(x + 1, 74, x + 11, 107, k.br, 2); t.linha(x + 11, 74, x + 1, 107, k.br, 2); }
    // porteira com chifres
    for (const x of [CX - 16, CX + 12]) pilar(k, x, 66, 5, 45, k.mad); t.ret(CX - 20, 68, 41, 6, k.mad[1]); t.ret(CX - 20, 68, 41, 1, k.mad[2]); t.ret(CX - 20, 73, 41, 1, k.mad[0]);
    for (const s of [-1, 1]) for (let i = 0; i < 17; i++) { const e = Math.max(1, 4 - i / 5), y = 61 - Math.pow(i / 16, 2) * 15; for (let j = 0; j < e; j++) t.p(CX + s * (7 + i * 0.85), y + j, i > 13 ? k.k : osso[j === 0 ? 2 : j > 2 ? 0 : 1]); }
    medalha(k, CX, 61, tema, 'terra'); entrada(k, tema, false); void H;
    for (const x of [CX - 12, CX + 9]) { t.ret(x, 76, 4, 14, tema[1]); t.ret(x, 76, 1, 14, tema[2]); t.p(x + 1, 90, tema[1]); }
    return fim(k, luzes());
  },
  /** 10 · Chapada Rubra: templo talhado no paredão de arenito, com cristais brotando da rocha */
  pedra(k, tema) {
    const { t, W, H } = k, r = [tema[0], tema[1], tema[2]], cri = [hex('#6c3ca0'), hex('#b070e0'), hex('#f0d0ff')];
    const topo = (x: number) => 30 + Math.round(Math.abs(x - 50) * 0.22 + Math.sin(x / 5) * 3 + (Math.floor(x / 9) % 3) * 4 - (x > 30 && x < 80 ? 8 : 0) + (x < 6 || x > 90 ? 14 : 0));
    for (let x = 1; x < W - 1; x++) for (let y = topo(x); y < H - 1; y++) { const j = y - topo(x), f = (y + Math.round(Math.sin(x / 9) * 3)) % 13; t.p(x, y, j < 2 ? r[2] : f === 0 ? r[0] : f === 1 && x % 7 < 4 ? r[2] : (x * 7 + y * 11) % 37 === 0 ? r[0] : x > W - 7 ? r[0] : r[1]); }
    // nicho talhado
    empena(k, CX, 34, 31, 22, k.par, k.par); t.ret(CX - 30, 59, 60, 52, r[0]); for (let y = 63; y < H; y += 7) for (let x = CX - 29; x < CX + 29; x++) if ((x + (y / 7 | 0) * 5) % 12 !== 0) t.p(x, y, hex('#4c2420'));
    for (const x of [CX - 29, CX - 16, CX + 11, CX + 24]) { pilar(k, x, 60, 6, 51, k.par); for (let y = 66; y < 106; y += 9) t.ret(x, y, 5, 1, k.par[0]); }
    // cristais
    const cristal = (cx: number, y: number, a: number, inc: number) => { for (let j = 0; j < a; j++) { const u = j / a, w = u > 0.7 ? (1 - u) * 9 : 2.7; for (let i = -Math.round(w); i <= Math.round(w); i++) t.p(cx + i + inc * u, y - j, i < 0 ? cri[2] : i < 2 ? cri[1] : cri[0]); } };
    cristal(12, 48, 26, -5); cristal(18, 50, 34, 1); cristal(24, 48, 20, 6); cristal(84, 46, 24, 2); cristal(90, 50, 16, 4); cristal(8, H - 2, 18, -3); cristal(14, H - 2, 26, 2); cristal(20, H - 2, 14, 4); cristal(90, H - 2, 18, 1);
    medalha(k, CX, 50, tema, 'pedra', cri[2]); entrada(k, tema); for (const x of [CX - 10, CX + 8]) lampiao(k, x, 74);
    return fim(k, luzes([16, 96, 12]));
  },
  /** 11 · Arraial Brasa: forno-vulcão de tijolo com a boca acesa, braseiros e bandeirinhas */
  brasa(k, tema) {
    const { t, W, H } = k, bar = rampa('#7a2c1c', '#b04c2c', '#dc7c48');
    // cone de tijolo
    for (let y = 34; y < 76; y++) { const u = (y - 34) / 42, m = 12 + Math.pow(u, 1.25) * 30; for (let i = -m; i < m; i++) { const f = (i + m) / (m * 2), li = Math.floor(y / 5), junta = y % 5 === 4 || (Math.round(i) + 100 + li * 4) % 9 === 0; t.p(50 + i, y, junta ? bar[0] : tom(bar, f)); } }
    t.ret(36, 32, 28, 5, k.ped[1]); t.ret(36, 32, 28, 1, k.ped[2]); t.ret(36, 36, 28, 1, k.ped[0]); t.ret(39, 32, 22, 2, k.c('o')); chama(k, 42, 32, 10); chama(k, 58, 32, 9); chama(k, 50, 32, 14);
    // rachaduras em brasa
    for (const p of [[[36, 44], [32, 51], [36, 57], [29, 66]], [[66, 42], [70, 49], [68, 55], [77, 66]]]) for (let i = 0; i < 3; i++) { t.linha(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], k.c('o'), 2); t.linha(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], k.luz); }
    tijolo(k, 4, 74, W - 8, 37, bar); t.ret(2, 71, W - 4, 4, k.ped[1]); t.ret(2, 71, W - 4, 1, k.ped[2]); t.ret(2, 74, W - 4, 1, k.ped[0]);
    varal(k, 4, 77, CX - 13, 78, 4); varal(k, CX + 13, 78, W - 5, 77, 3);
    for (const x of [14, 86]) { t.ret(x - 2, 98, 4, 12, k.met[0]); t.ret(x - 7, 93, 14, 5, k.met[1]); t.ret(x - 7, 93, 14, 1, k.met[2]); t.ret(x - 5, 98, 10, 1, k.met[0]); chama(k, x, 93, 11); }
    for (const x of [CX - 14, CX + 9]) pilar(k, x, 72, 5, 39, k.ped); medalha(k, CX, 66, tema, 'brasa'); entrada(k, tema);
    for (const x of [30, 74]) { t.ret(x, 86, 6, 13, tema[1]); t.ret(x, 86, 1, 13, tema[2]); t.p(x + 2, 99, tema[1]); t.p(x + 3, 99, tema[1]); } void H;
    return fim(k, luzes([50, 27, 24], [14, 88, 16], [86, 88, 14]));
  },
  /** 12 · Cidade Ginga: barracão da roda, frontão colonial, berimbaus cruzados e atabaques na porta */
  ginga(k, tema) {
    const { t, W, H } = k, cor = rampa('#c08020', '#f4c040', '#ffe890'), az = rampa('#1c6a6a', '#2c9c94', '#70d0c0');
    parede(k, 4, YP, W - 8, 46, cor, az); telhado(k, 0, YP - 22, W, 25, k.tel, { recuo: 4 });
    // frontão curvo
    for (let j = 0; j < 40; j++) { const mf = j < 10 ? 9 * Math.sqrt(1 - (1 - j / 10) ** 2) + 2 : j < 22 ? 11 + Math.pow((j - 10) / 12, 2) * 14 : 26, m = Math.round(mf); t.ret(CX - m, 26 + j, m * 2, 1, cor[1]); t.ret(CX - m, 26 + j, 3, 1, k.br); t.ret(CX + m - 3, 26 + j, 3, 1, k.par[0]); }
    t.ret(CX - 28, 64, 56, 3, k.br); t.ret(CX - 28, 67, 56, 1, k.par[0]);
    // berimbaus cruzados atrás da medalha
    for (const s of [-1, 1]) { for (let i = 0; i <= 44; i++) { const u = i / 44, x = CX + s * (-20 + u * 38 + Math.sin(u * Math.PI) * 4), y = 66 - u * 42 + Math.sin(u * Math.PI) * 4; t.ret(Math.round(x), Math.round(y), 2, 1, k.mad[u > 0.5 ? 1 : 0]); } t.linha(CX - s * 20, 65, CX + s * 18, 25, hex('#f4f0e0')); t.esfera(CX - s * 15, 58, 4, 4, [k.mad[0], hex('#c8823c'), hex('#f0b468')]); }
    medalha(k, CX, 46, tema, 'ginga'); varal(k, 5, 68, CX - 14, 69, 5); varal(k, CX + 14, 69, W - 6, 68, 4);
    // porta e janelas em arco com cercadura
    for (const x of [9, 24]) janela(k, x, 82, 9, 13, k.br === 0 ? cor : az, { arco: true }); janela(k, 80, 82, 9, 13, az, { arco: true });
    entrada(k, az); const tambor = (x: number, h: number, r: Rampa) => { for (let i = 0; i < 9; i++) { t.ret(x + i, H - 2 - h, 1, h, tom(k.mad, i / 8)); } t.ret(x - 1, H - 3 - h, 11, 2, k.br); t.ret(x, H - h + 2, 9, 2, r[1]); t.ret(x, H - 6, 9, 2, r[0]); };
    tambor(CX - 23, 15, tema); tambor(CX + 14, 18, k.det2);
    return fim(k, luzes());
  },
  /** 13 · Brejo Roxo: serpentário de botica, telhado escorrendo e a cobra enrolada na torre */
  veneno(k, tema) {
    const { t, W, H } = k, gosma = [hex('#3c8c1c'), hex('#7cd034'), hex('#d8f880')], pel = [hex('#1c6a50'), hex('#2ca070'), hex('#8ce8b0')];
    parede(k, 22, YP, W - 25, 46, k.par); for (let y = YP + 8; y < H; y += 8) t.ret(22, y, W - 25, 1, k.par[0]);
    telhado(k, 19, YP - 28, W - 19, 31, tema, { recuo: 9 });
    torre(k, 4, 30, 18, k.ped); for (let y = 38; y < H; y += 9) t.ret(4, y, 18, 1, k.ped[0]);
    for (let j = 0; j < 24; j++) { const m = 1 + j * 0.52; for (let i = -m; i < m; i++) t.p(13 + i, 7 + j, j % 5 === 4 ? tema[0] : tom(tema, (i + m) / (m * 2))); }
    // gosma pingando dos beirais
    for (let x = 19; x < W; x++) { const a = 2 + [0, 2, 5, 8, 6, 2, 0, 1, 4, 3, 0][x % 11]; for (let j = 0; j < a; j++) t.p(x, YP + 1 + j, j === 0 ? gosma[2] : x % 11 > 3 ? gosma[1] : j === a - 1 ? gosma[0] : gosma[1]); }
    for (let i = 0; i < 18; i++) for (let j = 0; j < 2 + [1, 4, 7, 3, 0, 2][i % 6]; j++) t.p(4 + i, 31 + j, gosma[j ? 1 : 2]);
    // cobra
    for (let n = 0; n < 3; n++) for (let i = -1; i < 19; i++) { const y = 54 + n * 17 - i * 0.45 + Math.sin(i / 3) * 0.6; for (let j = 0; j < 6; j++) t.p(4 + i, y + j, j === 0 ? pel[2] : j > 4 ? pel[0] : Math.floor(i / 3) % 2 && j < 4 && j > 1 ? tema[1] : pel[1]); }
    t.esfera(22, 42, 6, 4.4, pel); t.p(24, 40, k.luz); t.p(25, 40, k.luz); t.p(25, 41, k.k); t.linha(28, 43, 31, 44, k.c('X')); t.p(32, 43, k.c('X')); t.p(32, 45, k.c('X')); t.linha(17, 43, 20, 46, pel[1], 4);
    // tanques de vidro
    for (const x of [80, 28]) { t.ret(x, 82, 10, 26, k.met[0]); t.ret(x + 1, 85, 8, 20, gosma[1]); t.ret(x + 1, 85, 2, 20, gosma[2]); t.ret(x + 7, 85, 2, 20, gosma[0]); t.elipse(x + 5, 92, 1.6, 1.6, gosma[2]); t.elipse(x + 4, 99, 1.2, 1.2, gosma[2]); t.ret(x - 1, 81, 12, 3, k.met[1]); t.ret(x - 1, 106, 12, 4, k.met[1]); t.ret(x - 1, 81, 12, 1, k.met[2]); }
    empena(k, CX, 40, 20, 22, k.par, tema); medalha(k, CX, 55, tema, 'veneno', gosma[2]); entrada(k, tema);
    for (const x of [CX - 15, CX + 10]) { t.ret(x, 76, 5, 19, tema[1]); t.ret(x, 76, 1, 19, tema[2]); t.p(x + 2, 95, tema[1]); }
    return fim(k, luzes([33, 95, 12], [85, 95, 12]));
  },
  /** 14 · Serra da Geada: galpão de toras com empenas altas, blocos de gelo, pingentes e neve grossa */
  geada(k, tema) {
    const { t, W, H } = k, ge = [hex('#5c94c8'), hex('#a4d4f0'), hex('#ecfaff')], neve = [hex('#b9c6e6'), hex('#e8f0ff'), k.br];
    for (let y = 60; y < H - 1; y++) for (let x = 5; x < W - 5; x++) { const j = (y - 60) % 7; t.p(x, y, j === 6 ? k.mad[0] : j === 0 ? k.mad[2] : k.mad[1]); }
    for (const x of [5, 34, 74, W - 10]) for (let y = 62; y < H - 2; y += 7) { t.elipse(x + 2, y + 2, 2.8, 2.8, k.mad[0]); t.elipse(x + 2, y + 2, 1.8, 1.8, k.mad[2]); }
    // três empenas com neve
    const emp = (cx: number, base: number, m: number, alt: number) => { for (let j = 0; j < alt; j++) { const w = (m * (j + 1)) / alt; for (let i = -w; i < w; i++) { const b = w - Math.abs(i); t.p(cx + i, base - alt + j, b < 5 + ((j * 3) % 5 < 2 ? 1 : 0) ? neve[b < 2 ? 2 : i > 0 ? 0 : 1] : b < 7 ? k.tel[0] : (j % 6 === 5 ? k.mad[0] : k.mad[1])); } } for (let x = cx - m; x < cx + m; x++) { t.ret(x, base, 1, 2, neve[1]); const p = [0, 3, 6, 4, 1, 0, 2, 5, 2][(x + 90) % 9]; for (let j = 0; j < p; j++) t.p(x, base + 2 + j, ge[j > p - 2 ? 1 : 2]); } };
    chamine(k, 26, 28, 30, k.ped); t.ret(24, 26, 10, 3, k.br);
    emp(16, 66, 17, 26); emp(88, 66, 8, 16); emp(CX, 66, 31, 58);
    // sóculo de gelo
    for (let x = 4; x < W - 4; x++) for (let y = H - 13; y < H - 1; y++) { const l = Math.floor((y - H + 13) / 6), u = (x + l * 6) % 12; t.p(x, y, u === 0 || (y - H + 13) % 6 === 5 ? ge[0] : u < 3 || (y - H + 13) % 6 === 0 ? ge[2] : ge[1]); }
    janela(k, 12, 76, 10, 12, tema); t.ret(11, 88, 12, 2, k.br); janela(k, 82, 77, 7, 10, tema); t.ret(81, 87, 9, 2, k.br);
    medalha(k, CX, 47, tema, 'geada'); janela(k, CX - 4, 28, 8, 9, k.mad); entrada(k, tema); estandartes(k, tema, 74, 17);
    for (const x of [44, 65]) { t.ret(x, 82, 3, 1, k.met[0]); lampiao(k, x, 83); }
    return fim(k, luzes([17, 82, 12]));
  },
  /** 15 · Planalto Lume: observatório de cúpula estrelada com a luneta apontada para o céu */
  mente(k, tema) {
    const { t, W, H } = k, ouro = [hex('#8a5a14'), hex('#d8a82c'), hex('#ffe690')], ceu = [hex('#1c1848'), hex('#342c78'), hex('#5c50b0')];
    parede(k, 4, YP, W - 8, 46, k.par); for (let x = 9; x < W - 8; x += 9) if (x < 36 || x > 74) t.ret(x, YP + 8, 1, 33, k.par[0]);
    const domo = (cx: number, y: number, rx: number, ry: number) => { cupula(k, cx, y, rx, ry, (f, j, x) => { const e = (x * 13 + j * 29 + 900) % 47; return e === 0 ? k.luz : e === 5 ? k.br : f < 0.16 ? ceu[2] : f > 0.78 ? ceu[0] : Math.abs(((x / rx) * 3 + 9) % 1.5) < 0.09 ? ceu[2] : ceu[1]; }); t.ret(cx - rx - 1, y, rx * 2 + 2, 4, ouro[1]); t.ret(cx - rx - 1, y, rx * 2 + 2, 1, ouro[2]); t.ret(cx - rx - 1, y + 3, rx * 2 + 2, 1, ouro[0]); };
    domo(15, YP - 3, 11, 17); parede(k, 24, 50, 64, 16, k.par); domo(CX, 48, 30, 36);
    // fenda e luneta
    for (let j = 0; j < 30; j++) t.ret(CX - 11 - Math.round(j * 0.12), 18 + j, 8, 1, j < 1 ? ouro[2] : ceu[0]); t.linha(CX - 6, 34, CX - 22, 10, ouro[0], 7); t.linha(CX - 7, 33, CX - 22, 10, ouro[1], 5); t.linha(CX - 9, 32, CX - 24, 10, ouro[2], 1); t.linha(CX - 27, 12, CX - 18, 6, ceu[1], 3);
    // anel astral
    for (let a = 0; a < 80; a++) { const u = (a / 80) * Math.PI * 2, x = 84 + Math.cos(u) * 9, y = 22 + Math.sin(u) * 4 + Math.cos(u) * 4; t.p(x, y, ouro[u > Math.PI ? 2 : 1]); t.p(x, y + 1, ouro[0]); } t.esfera(84, 22, 4, 4, [tema[0], tema[1], tema[2]]); t.ret(83, 27, 2, 12, ouro[1]);
    for (const x of [CX - 28, CX - 15, CX + 11, CX + 24]) pilar(k, x, 52, 4, 59, k.par);
    medalha(k, CX, 62, tema, 'mente'); entrada(k, tema); for (const x of [CX - 23, CX + 17]) { t.ret(x, 72, 6, 18, tema[1]); t.ret(x, 72, 1, 18, tema[2]); t.p(x + 2, 77, k.luz); t.p(x + 3, 82, k.luz); t.p(x + 2, 90, tema[1]); t.p(x + 3, 90, tema[1]); }
    janela(k, 12, 80, 9, 14, tema, { arco: true }); t.ret(4, H - 5, 38, 4, k.ped[2]); t.ret(72, H - 5, W - 76, 4, k.ped[2]);
    return fim(k, luzes([15, 87, 10]));
  },
  /** 16 · Aldeia Tupã: Casa de Provas, grande cobertura de palha sobre pedra e quatro totens dos elementos */
  lenda(k, tema) {
    const { t, W, H } = k, palha = rampa('#94682c', '#c89c48', '#f0d488');
    parede(k, 6, 74, W - 12, 37, k.ped); for (let y = 80; y < H; y += 7) for (let x = 6; x < W - 6; x++) if ((x + y * 2) % 13 === 0 || y % 14 === 0) t.p(x, y, k.ped[0]);
    // cobertura alta de palha em camadas
    for (let y = 12; y < 80; y++) { const u = (y - 12) / 68, m = 6 + Math.pow(u, 0.62) * 41, fx = Math.floor((y - 12) / 11), b = (y - 12) % 11; for (let x = -m; x < m; x++) { if (b > 8 && (x * 7 + fx * 3 + 700) % 5 < 2 && b === 10) { t.p(48 + x, y, palha[0]); continue; } t.p(48 + x, y, b === 10 ? palha[0] : b === 0 ? palha[2] : (x * 7 + y * 3 + 700) % 6 === 0 ? palha[0] : (x * 5 + y * 2 + 700) % 9 === 0 ? palha[2] : x > m * 0.72 ? palha[0] : palha[1]); } }
    for (let x = 1; x < W - 1; x += 2) t.ret(x, 80, 1, 2 + (x % 3), palha[(x >> 1) % 3 ? 1 : 0]);
    nevar(k, 0, W, 6);
    t.linha(42, 14, 36, 3, k.mad[1], 2); t.linha(54, 14, 60, 3, k.mad[1], 2); t.ret(41, 11, 15, 3, k.mad[2]);
    // portal: arco de pedra com raio e escama
    for (let y = 48; y < 82; y++) { const m = y < 62 ? 24 * Math.sqrt(1 - ((62 - y) / 15) ** 2) : 24; for (let x = -m; x < m; x++) t.p(CX + x, y, Math.abs(x) > m - 4 || y < 51 ? tema[x < 0 ? 2 : 0] : k.ped[1]); } t.ret(CX - 24, 78, 48, 3, tema[1]); t.ret(CX - 24, 78, 48, 1, tema[2]); for (let x = CX - 20; x < CX + 20; x += 6) t.ret(x, 79, 3, 2, k.luz);
    t.ret(CX - 19, 81, 38, 30, k.ped[0]);
    medalha(k, CX, 65, tema, 'lenda', k.luz); entrada(k, tema);
    // totens: fogo, água, terra e vento
    [[8, '#e0502c', '#ffc040'], [24, '#2c84d0', '#b0e8ff'], [76, '#a86430', '#f0b870'], [87, '#8c98b8', '#ffffff']].forEach(([x, a, b]) => { const px = x as number, r = [hex(a as string), hex(b as string)]; pilar(k, px - 3, 84, 7, 27, k.mad); t.ret(px - 3, 89, 6, 5, r[0]); t.p(px - 2, 91, r[1]); t.p(px + 1, 91, r[1]); t.ret(px - 3, 98, 6, 4, r[0]); t.ret(px - 2, 99, 4, 1, r[1]); t.elipse(px, 81, 3, 3.4, r[0]); t.elipse(px, 81, 1.6, 2, r[1]); });
    return fim(k, luzes([8, 82, 10]));
  },
};
