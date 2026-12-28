/**
 * Pintores dos objetos EXTERIORES do catálogo (prédios, barcos, mobiliário de rua, natureza).
 * Cada pintor devolve o sprite inteiro de (w·16) × ((h + alto)·16) px nas cores de `dia`;
 * o compositor manda as linhas acima do rodapé para a camada alta e projeta a sombra.
 * As cores de construção vêm do tileset da zona (casario muda de cara em cada bioma).
 */
import type { ObjetoSpawn } from '../../../src/core/tipos';
import type { TilesetExterior } from '../../../src/data/tilesets/tipos';
import type { ObjetoCatalogo } from '../../../src/data/catalogo-objetos';
import { Img, VAZIO, hex } from '../../pixel/tile';
import { ARVORES, type Cores } from './arvores';
import { Tela, type Rampa } from './pintor';
import { FACHADAS } from './ginasios';

export type InfoObjeto = Pick<ObjetoCatalogo, 'w' | 'h' | 'alto'>;
export interface ObjetoPintado {
  img: Img;
  /** 4 quadros (objetos animados); só o rodapé anima */
  quadros?: Img[];
  sombra?: 'caixa' | 'elipse' | 'nenhuma';
  /** pontos de luz noturna [x, y, raio] em px do sprite */
  luzes?: [number, number, number][];
}
export interface CtxObjeto { c: Cores; ts: TilesetExterior; spawn: ObjetoSpawn; info: InfoObjeto }
export type PintorObjeto = (x: CtxObjeto) => ObjetoPintado;

export interface K { c: Cores; par: Rampa; tel: Rampa; det: Rampa; det2: Rampa; ped: Rampa; met: Rampa; mad: Rampa; vidro: number; luz: number; k: number; br: number; neve: boolean; W: number; H: number; t: Tela }
export function kit(x: CtxObjeto): K {
  const cn = x.ts.construcao, h3 = (r: [string, string, string]) => r.map(hex);
  const W = x.info.w * 16, H = (x.info.h + x.info.alto) * 16;
  return {
    c: x.c, par: h3(cn.parede), tel: h3(cn.telhado), det: h3(cn.detalhe), det2: h3(cn.detalhe2), ped: h3(cn.pedra), met: h3(cn.metal),
    mad: ['m', 'M', 'n'].map(x.c), vidro: hex(cn.vidro), luz: hex(cn.luz), k: x.c('k'), br: hex('#ffffff'), neve: !!cn.neve, W, H, t: new Tela(W, H),
  };
}
export const rampa = (a: string, b: string, c: string): Rampa => [hex(a), hex(b), hex(c)];

/* ------------------------------ peças de construção ------------------------------ */
export type Estilo = 'telha' | 'zinco' | 'palha' | 'liso';
export function telhado(k: K, x: number, y: number, w: number, h: number, r: Rampa, o: { recuo?: number; estilo?: Estilo } = {}) {
  const { t } = k, recuo = o.recuo ?? 3, estilo = o.estilo ?? 'telha';
  for (let j = 0; j < h; j++) {
    const ins = Math.round(recuo * (1 - j / Math.max(1, h - 1)));
    const x0 = x + ins, x1 = x + w - 1 - ins;
    for (let i = x0; i <= x1; i++) {
      let tom = 1;
      const ii = i - x;
      if (j === 0) tom = 2;
      else if (j === h - 1) tom = 0;
      else if (estilo === 'telha') {
        const jj = j - 1, fila = (jj / 4) | 0, fase = jj % 4, u = ii + fila * 2;
        tom = fase === 3 ? (u % 4 === 0 ? 1 : 0) : fase === 0 && u % 4 === 2 ? 2 : fase === 1 && u % 4 === 2 ? 2 : 1;
      } else if (estilo === 'zinco') tom = j % 9 === 8 ? 0 : ii % 3 === 0 ? 0 : ii % 3 === 1 ? 2 : 1;
      else if (estilo === 'palha') tom = (ii * 7 + j * 3) % 5 === 0 ? 0 : (ii * 5 + j * 2) % 7 === 0 ? 2 : j % 6 === 5 && ii % 2 ? 0 : 1;
      if (i >= x1 - 2 && tom > 0 && j > 0) tom--;
      if (i === x0 && j > 0 && j < h - 1) tom = 2;
      let cor = r[tom];
      if (k.neve && j < h * 0.5 - (ii * 3 % 5 < 2 ? 2 : 0) - (ii % 7 === 3 ? 3 : 0)) cor = j < 2 || i < x0 + 3 ? k.br : i >= x1 - 3 ? hex('#b9c6e6') : hex('#e8f0ff');
      t.p(i, j + y, cor);
    }
  }
}
export function parede(k: K, x: number, y: number, w: number, h: number, r: Rampa, barrado?: Rampa) {
  const { t } = k;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let tom = 1;
    if (i === 0) tom = 2; else if (i >= w - 2) tom = 0;
    if (j < 2) tom = 0;
    else if ((i * 5 + j * 11) % 41 === 0 && tom === 1) tom = 0;
    t.p(x + i, y + j, r[tom]);
  }
  if (barrado) { t.ret(x, y + h - 5, w, 5, barrado[1]); t.ret(x, y + h - 5, w, 1, barrado[2]); t.ret(x, y + h - 1, w, 1, barrado[0]); t.ret(x + w - 2, y + h - 4, 2, 3, barrado[0]); }
}
/** parede de tábuas (casas de madeira) ou de tijolo */
export function tabuado(k: K, x: number, y: number, w: number, h: number, r: Rampa, vertical = false) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const a = vertical ? i : j, b = vertical ? j : i;
    let tom = a % 4 === 3 ? 0 : a % 4 === 0 ? 2 : 1;
    if (tom === 2 && (b * 3 + a) % 7 > 3) tom = 1;
    if (j < 2 || i >= w - 2) tom = 0;
    k.t.p(x + i, y + j, r[tom]);
  }
}
export function tijolo(k: K, x: number, y: number, w: number, h: number, r: Rampa) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const fila = (j / 4) | 0, junta = j % 4 === 3 || (i + fila * 4) % 8 === 7;
    let tom = junta ? 0 : (i * 3 + fila * 5) % 11 === 0 ? 2 : 1;
    if (j < 2 || i >= w - 2) tom = 0;
    k.t.p(x + i, y + j, r[tom]);
  }
}
export function porta(k: K, x: number, y: number, w: number, h: number, r: Rampa, arco = false) {
  const { t } = k;
  t.ret(x - 1, y - 1, w + 2, h + 1, r[0]);
  t.ret(x, y, w, h, r[1]);
  t.ret(x, y, 1, h, r[2]);
  t.ret(x + (w >> 1), y, 1, h, r[0]);
  t.ret(x + 2, y + 2, (w >> 1) - 3, 1, r[2]); t.ret(x + 2, y + (h >> 1), (w >> 1) - 3, 1, r[0]);
  t.ret(x + (w >> 1) + 2, y + 2, (w >> 1) - 3, 1, r[2]); t.ret(x + (w >> 1) + 2, y + (h >> 1), (w >> 1) - 3, 1, r[0]);
  t.p(x + (w >> 1) + 2, y + (h >> 1) + 3, k.luz);
  if (arco) { t.p(x - 1, y - 1, VAZIO); t.p(x + w, y - 1, VAZIO); t.ret(x + 1, y - 2, w - 2, 1, r[0]); t.ret(x + 2, y - 1, w - 4, 1, k.vidro); }
  t.ret(x - 2, y + h, w + 4, 1, k.ped[2]);
}
export function janela(k: K, x: number, y: number, w: number, h: number, mold: Rampa, o: { ven?: Rampa; arco?: boolean; floreira?: boolean } = {}) {
  const { t } = k;
  if (o.ven) for (const vx of [x - 4, x + w + 1]) { t.ret(vx, y, 3, h, o.ven[1]); for (let j = 1; j < h; j += 2) t.ret(vx, y + j, 3, 1, o.ven[0]); t.ret(vx, y, 3, 1, o.ven[2]); }
  t.ret(x, y, w, h, mold[1]); t.ret(x, y, w, 1, mold[2]); t.ret(x, y + h - 1, w, 1, mold[0]);
  t.ret(x + 1, y + 1, w - 2, h - 2, k.vidro);
  t.ret(x + (w >> 1), y + 1, 1, h - 2, mold[1]); t.ret(x + 1, y + (h >> 1), w - 2, 1, mold[1]);
  t.p(x + 2, y + 2, k.br); t.p(x + 1, y + 2, k.br);
  if (o.arco) { t.ret(x + 1, y - 1, w - 2, 1, mold[2]); t.ret(x + 2, y - 2, w - 4, 1, mold[1]); }
  t.ret(x - 1, y + h, w + 2, 1, mold[0]);
  if (o.floreira) {
    t.ret(x - 1, y + h + 1, w + 2, 2, k.mad[1]); t.ret(x - 1, y + h + 2, w + 2, 1, k.mad[0]);
    for (let i = 0; i < w + 1; i += 2) { t.p(x - 1 + i, y + h, k.c('v')); t.p(x + i, y + h - 1, i % 4 ? k.c('p') : k.c('y')); }
  }
}
export function chamine(k: K, x: number, y: number, h: number, r: Rampa) {
  k.t.ret(x, y, 6, h, r[1]); k.t.ret(x, y, 1, h, r[2]); k.t.ret(x + 4, y, 2, h, r[0]);
  k.t.ret(x - 1, y - 2, 8, 3, r[1]); k.t.ret(x - 1, y - 2, 8, 1, r[2]); k.t.ret(x - 1, y, 8, 1, r[0]);
}
/** degrau de pedra na frente da porta */
const degrau = (k: K, x: number, w: number) => { k.t.ret(x, k.H - 2, w, 2, k.ped[1]); k.t.ret(x, k.H - 2, w, 1, k.ped[2]); };
export function lampiao(k: K, x: number, y: number) {
  k.t.ret(x, y, 3, 1, k.met[0]); k.t.ret(x, y + 1, 3, 3, k.luz); k.t.p(x + 1, y + 2, k.br); k.t.ret(x, y + 4, 3, 1, k.met[0]);
}
export const fim = (k: K, extra: Partial<ObjetoPintado> = {}): ObjetoPintado => { k.t.contornar(k.k); return { img: k.t.img, ...extra }; };

interface OpCasa {
  pAlt?: number; tAlt?: number; tel?: Rampa; estilo?: Estilo; par?: Rampa; bar?: Rampa | null; material?: 'reboco' | 'madeira' | 'tijolo';
  portaX: number; portaCor?: Rampa; janelas?: number[]; ven?: Rampa; floreira?: boolean; chamine?: number; alpendre?: boolean; recuo?: number;
}
/** casa térrea: parede, telhado de quatro águas visto de frente, porta e janelas */
function casa(k: K, o: OpCasa): { yP: number; yT: number } {
  const { t, W, H } = k;
  const pAlt = o.pAlt ?? 26, tAlt = o.tAlt ?? 36, par = o.par ?? k.par, tel = o.tel ?? k.tel;
  const yP = H - 1 - pAlt, yT = yP - tAlt + 5;
  if (o.material === 'madeira') tabuado(k, 2, yP, W - 4, pAlt, par); else if (o.material === 'tijolo') tijolo(k, 2, yP, W - 4, pAlt, par);
  else parede(k, 2, yP, W - 4, pAlt, par, o.bar === null ? undefined : o.bar ?? k.det);
  if (o.chamine !== undefined) chamine(k, o.chamine, yT - 5, 14, k.ped);
  telhado(k, 0, yT, W, tAlt, tel, { estilo: o.estilo, recuo: o.recuo ?? 4 });
  t.ret(2, yT + tAlt, W - 4, 2, par[0]);
  for (const jx of o.janelas ?? []) janela(k, jx, yP + 8, 10, 10, o.portaCor ?? k.det, { ven: o.ven, floreira: o.floreira });
  porta(k, o.portaX, H - 1 - 18, 12, 17, o.portaCor ?? k.det);
  degrau(k, o.portaX - 2, 16);
  if (o.alpendre) {
    telhado(k, 0, yP + 3, W, 8, tel, { estilo: o.estilo, recuo: 1 });
    for (const px of [3, W - 6, o.portaX - 4, o.portaX + 13]) { t.ret(px, yP + 11, 3, pAlt - 11, k.mad[1]); t.ret(px, yP + 11, 1, pAlt - 11, k.mad[2]); t.ret(px + 2, yP + 11, 1, pAlt - 11, k.mad[0]); }
  }
  return { yP, yT };
}
/** sobrado colonial: fachada colorida, cunhais e molduras brancas, sacadas de ferro, beiral */
function sobrado(k: K, cor: Rampa, o: { portaX: number; janelas: number[]; azulejo?: boolean }): void {
  const { t, W, H } = k;
  const pAlt = 50, yP = H - 1 - pAlt, tAlt = 20, yT = yP - tAlt + 4;
  parede(k, 2, yP, W - 4, pAlt, cor);
  t.ret(2, yP, 3, pAlt, k.par[1]); t.ret(W - 5, yP, 3, pAlt, k.par[0]); t.ret(2, yP, 1, pAlt, k.par[2]);
  t.ret(2, yP + 24, W - 4, 2, k.par[1]); t.ret(2, yP + 26, W - 4, 1, cor[0]);
  telhado(k, 0, yT, W, tAlt, k.tel, { recuo: 3 });
  t.ret(1, yT + tAlt, W - 2, 2, k.par[2]); t.ret(1, yT + tAlt + 2, W - 2, 1, k.par[0]); t.ret(2, yT + tAlt + 3, W - 4, 2, cor[0]);
  for (const jx of o.janelas) {
    janela(k, jx, yP + 9, 8, 13, k.par, { arco: true });
    t.ret(jx - 2, yP + 19, 12, 1, k.met[2]); for (let i = 0; i < 12; i += 2) t.ret(jx - 2 + i, yP + 20, 1, 3, k.met[0]); t.ret(jx - 2, yP + 23, 12, 1, k.met[1]);
    if (jx < o.portaX - 6 || jx > o.portaX + 10) janela(k, jx, yP + 31, 8, 11, k.par, { arco: true });
  }
  if (o.azulejo) for (let i = 5; i < W - 5; i++) for (let j = 0; j < 5; j++) t.p(i, H - 6 + j, (i + j) % 4 === 0 ? k.det[0] : (i - j + 8) % 4 === 0 ? k.det[2] : (i % 4 === 2 && j === 2) ? k.det2[1] : k.br);
  else t.ret(2, H - 5, W - 4, 4, k.ped[1]);
  porta(k, o.portaX, H - 1 - 19, 12, 18, k.det, true);
  degrau(k, o.portaX - 2, 16);
}
/** placa redonda de fachada com desenho de 5×5 */
function emblema(k: K, cx: number, cy: number, fundo: Rampa, desenho: string[], cor: number) {
  k.t.elipse(cx, cy, 6, 6, fundo[0]); k.t.elipse(cx, cy, 5, 5, fundo[1]); k.t.elipse(cx - 1, cy - 1, 3, 3, fundo[2]);
  desenho.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== '.') k.t.p(cx - 2 + i, cy - 2 + j, cor); });
}
const FOLHA5 = ['..##.', '.###.', '####.', '.##..', '#....'];
const ENGRENAGEM5 = ['.#.#.', '#####', '.#.#.', '#####', '.#.#.'];
const ESTRELA5 = ['..#..', '.###.', '#####', '.###.', '.#.#.'];

/* ------------------------------ os pintores ------------------------------ */
const P: Record<string, PintorObjeto> = {};

P['casa-a'] = (x) => { const k = kit(x); casa(k, { portaX: 18, janelas: [40], ven: k.det }); return fim(k, { luzes: [[24, k.H - 4, 12]] }); };
P['casa-b'] = (x) => {
  const k = kit(x);
  casa(k, { par: k.det2, bar: k.par, portaX: 34, portaCor: rampa('#6a3a2a', '#a8623a', '#d89858'), janelas: [9], floreira: true, chamine: 44, tAlt: 34 });
  return fim(k, { luzes: [[40, k.H - 4, 12]] });
};
P['casa-c'] = (x) => { const k = kit(x); casa(k, { portaX: 34, janelas: [9, 60], alpendre: true, tAlt: 32, bar: k.det2 }); return fim(k, { luzes: [[40, k.H - 4, 14]] }); };
P['casa-d'] = (x) => {
  const k = kit(x);
  casa(k, { material: 'madeira', par: k.mad, tel: k.met, estilo: 'zinco', portaX: 18, portaCor: k.det2, janelas: [40], tAlt: 30, pAlt: 28 });
  return fim(k, { luzes: [[24, k.H - 4, 12]] });
};
P['casa-e'] = (x) => { const k = kit(x); casa(k, { portaX: 18, janelas: [], bar: k.det2, portaCor: k.det2, tAlt: 34, recuo: 5 }); janela(k, 34, k.H - 20, 8, 9, k.det2); return fim(k, { luzes: [[24, k.H - 4, 12]] }); };
P['casa-f'] = (x) => {
  const k = kit(x), { t } = k;
  const { yT } = casa(k, { portaX: 50, janelas: [8, 26], ven: k.det2, portaCor: k.det2, bar: null, tAlt: 34 });
  // caixa-d'água no telhado e varal com roupas na lateral
  t.ret(10, yT - 6, 12, 9, k.det[1]); t.ret(10, yT - 6, 12, 1, k.det[2]); t.ret(20, yT - 5, 2, 8, k.det[0]); t.ret(9, yT - 7, 14, 1, k.det[0]);
  t.ret(4, k.H - 10, 40, 1, k.met[2]);
  [[7, k.det2[1]], [15, k.br], [31, k.det[1]], [38, k.tel[2]]].forEach(([vx, cor]) => { t.ret(vx, k.H - 9, 5, 5, cor); t.ret(vx, k.H - 5, 5, 1, k.par[0]); });
  return fim(k, { luzes: [[56, k.H - 4, 12]] });
};
P['casa-palafita'] = (x) => {
  const k = kit(x), { t, W, H } = k;
  const palha = rampa('#a8782e', '#d8b050', '#f4dc86');
  const yPiso = H - 14;
  for (const px of [5, 24, 40, W - 8]) { t.ret(px, yPiso, 3, 13, k.mad[1]); t.ret(px, yPiso, 1, 13, k.mad[2]); t.ret(px + 2, yPiso, 1, 13, k.mad[0]); t.ret(px - 1, H - 2, 5, 1, k.c('e')); }
  t.ret(0, yPiso - 3, W, 4, k.mad[1]); t.ret(0, yPiso - 3, W, 1, k.mad[2]); t.ret(0, yPiso, W, 1, k.mad[0]);
  tabuado(k, 3, yPiso - 27, W - 6, 24, k.mad, true);
  telhado(k, 0, yPiso - 54, W, 30, palha, { estilo: 'palha', recuo: 7 });
  for (let i = 1; i < W - 1; i += 2) t.p(i, yPiso - 24, palha[0]);
  janela(k, 42, yPiso - 20, 9, 9, k.det2);
  porta(k, 18, yPiso - 20, 12, 17, k.det);
  // escada de mão até o chão
  t.ret(19, yPiso + 1, 1, 12, k.mad[2]); t.ret(28, yPiso + 1, 1, 12, k.mad[0]); for (let j = 3; j < 13; j += 3) t.ret(20, yPiso + j, 8, 1, k.mad[1]);
  return fim(k, { sombra: 'nenhuma', luzes: [[24, H - 20, 12]] });
};
P['casa-colonial-a'] = (x) => { const k = kit(x); sobrado(k, k.det2, { portaX: 18, janelas: [8, 28, 48] }); return fim(k, { luzes: [[24, k.H - 4, 12]] }); };
P['casa-colonial-b'] = (x) => { const k = kit(x); sobrado(k, k.det, { portaX: 34, janelas: [8, 28, 48], azulejo: true }); return fim(k, { luzes: [[40, k.H - 4, 12]] }); };
P['casa-colonial-c'] = (x) => { const k = kit(x); sobrado(k, rampa('#b8506a', '#ee8a9c', '#ffc2c8'), { portaX: 34, janelas: [9, 36, 63] }); return fim(k, { luzes: [[40, k.H - 4, 12]] }); };

P.posto = (x) => {
  const k = kit(x), { t, H } = k;
  const verde = rampa('#147a72', '#22b09a', '#6fe0c0');
  const { yT } = casa(k, { tel: verde, portaX: 34, portaCor: verde, janelas: [8, 62], bar: verde, tAlt: 36 });
  // frontão com o emblema da folha e lampiões na porta
  t.ret(28, yT + 16, 24, 20, k.par[1]); t.ret(28, yT + 16, 24, 1, k.par[2]); t.ret(50, yT + 17, 2, 19, k.par[0]);
  for (let j = 0; j < 8; j++) t.ret(28 + j * 1.5, yT + 15 - j, 24 - j * 3, 1, j === 7 ? verde[2] : verde[1]);
  emblema(k, 40, yT + 26, verde, FOLHA5, k.br);
  lampiao(k, 29, H - 18); lampiao(k, 48, H - 18);
  return fim(k, { luzes: [[40, H - 6, 20]] });
};
P.venda = (x) => {
  const k = kit(x), { t, W, H } = k;
  const { yP } = casa(k, { portaX: 18, janelas: [], bar: k.det2, tAlt: 32 });
  // vitrine e toldo listrado
  t.ret(36, H - 20, 22, 13, k.det[0]); t.ret(37, H - 19, 20, 11, k.vidro); t.ret(47, H - 19, 1, 11, k.det[1]); t.p(39, H - 17, k.br); t.p(40, H - 18, k.br);
  for (const [vx, cor] of [[39, k.det2[1]], [43, k.tel[2]], [50, k.c('v')], [54, k.det2[2]]] as [number, number][]) t.ret(vx, H - 12, 3, 4, cor);
  for (let i = 1; i < W - 1; i++) for (let j = 0; j < 8; j++) t.p(i + (j > 5 ? 0 : 0), yP + 2 + j, ((i / 5) | 0) % 2 ? (j > 5 ? k.par[0] : k.br) : j > 5 ? k.tel[0] : j === 0 ? k.tel[2] : k.tel[1]);
  for (let i = 1; i < W - 1; i++) if (((i / 5) | 0) % 2 === 0 || i % 5 !== 2) t.p(i, yP + 10, ((i / 5) | 0) % 2 ? k.par[0] : k.tel[0]);
  // caixotes de mercadoria
  t.caixa(2, H - 9, 8, 8, k.mad); t.ret(3, H - 10, 6, 2, k.c('X')); t.p(4, H - 10, k.c('o'));
  return fim(k, { luzes: [[24, H - 4, 12], [47, H - 6, 14]] });
};
P.ginasio = (x) => {
  const k = kit(x), { t, W, H } = k;
  // fachada temática do ginásio (`tema` no spawn); sem tema, o templo de pedra (Salão da Vila Cascavel e Conselho)
  const fachada = FACHADAS[String(x.spawn.tema ?? '')];
  if (fachada) return fachada(k, typeof x.spawn.cor === 'string' ? rampa(...(x.spawn.cor as string).split(',') as [string, string, string]) : k.det);
  const tema = typeof x.spawn.cor === 'string' ? rampa(...(x.spawn.cor as string).split(',') as [string, string, string]) : k.det;
  const yP = H - 1 - 46;
  parede(k, 3, yP, W - 6, 46, k.ped);
  for (let j = 6; j < 46; j += 6) t.ret(3, yP + j, W - 6, 1, k.ped[0]);
  telhado(k, 0, yP - 30, W, 34, k.tel, { recuo: 6 });
  // frontão triangular com medalha
  for (let j = 0; j < 20; j++) { const m = Math.round(j * 1.5); t.ret(48 - m, yP - 16 + j, m * 2, 1, j === 0 ? k.par[2] : k.par[1]); t.p(48 - m, yP - 16 + j, k.par[2]); t.p(47 + m, yP - 16 + j, k.par[0]); }
  t.ret(16, yP + 2, 64, 3, k.par[1]); t.ret(16, yP + 2, 64, 1, k.par[2]); t.ret(16, yP + 5, 64, 1, k.ped[0]);
  emblema(k, 48, yP - 5, tema, ESTRELA5, k.br);
  for (const cx of [18, 34, 58, 74]) { t.ret(cx, yP + 6, 5, 39, k.par[1]); t.ret(cx, yP + 6, 1, 39, k.par[2]); t.ret(cx + 3, yP + 6, 2, 39, k.par[0]); t.ret(cx - 1, yP + 6, 7, 2, k.par[2]); t.ret(cx - 1, H - 4, 7, 3, k.par[0]); }
  for (const bx of [25, 65]) { t.ret(bx, yP + 10, 7, 22, tema[1]); t.ret(bx, yP + 10, 1, 22, tema[2]); t.ret(bx + 5, yP + 10, 2, 22, tema[0]); t.p(bx + 3, yP + 32, tema[1]); t.ret(bx + 2, yP + 15, 3, 3, k.br); }
  porta(k, 41, H - 1 - 24, 14, 23, tema, true);
  janela(k, 6, yP + 14, 8, 12, k.par, { arco: true }); janela(k, W - 14, yP + 14, 8, 12, k.par, { arco: true });
  t.ret(36, H - 3, 24, 3, k.ped[2]); t.ret(36, H - 1, 24, 1, k.ped[0]);
  return fim(k, { luzes: [[48, H - 6, 22]] });
};
P.laboratorio = (x) => {
  const k = kit(x), { t, W, H } = k;
  const yP = H - 1 - 34;
  parede(k, 2, yP, W - 4, 34, k.par, k.det);
  // telhado plano com platibanda, claraboia e antena parabólica
  t.ret(0, yP - 20, W, 22, k.met[1]); for (let i = 0; i < W; i += 6) t.ret(i, yP - 19, 1, 20, k.met[0]);
  t.ret(0, yP - 20, W, 2, k.met[2]); t.ret(0, yP, W, 3, k.par[1]); t.ret(0, yP, W, 1, k.par[2]); t.ret(0, yP + 3, W, 1, k.par[0]);
  t.ret(10, yP - 16, 22, 11, k.det[0]); t.ret(11, yP - 15, 20, 9, k.vidro); t.ret(21, yP - 15, 1, 9, k.det[1]); t.p(13, yP - 13, k.br); t.p(14, yP - 14, k.br);
  t.ret(70, yP - 20, 2, 12, k.met[0]); t.esfera(71, yP - 24, 9, 6, [k.met[0], k.met[1], k.met[2], k.br]); t.ret(63, yP - 24, 17, 7, VAZIO); t.esfera(71, yP - 25, 8, 3, [k.met[0], k.met[1], k.met[2]]); t.p(71, yP - 29, k.c('X')); t.ret(71, yP - 28, 1, 3, k.met[0]);
  for (const jx of [6, 22, 56, 72]) { t.ret(jx, yP + 8, 14, 14, k.det[0]); t.ret(jx + 1, yP + 9, 12, 12, k.vidro); t.ret(jx + 7, yP + 9, 1, 12, k.det[1]); t.ret(jx + 1, yP + 15, 12, 1, k.det[1]); t.p(jx + 2, yP + 11, k.br); t.p(jx + 3, yP + 10, k.br); }
  porta(k, 34, H - 1 - 20, 12, 19, k.det, true);
  t.ret(30, H - 26, 20, 4, k.det2[1]); t.ret(30, H - 26, 20, 1, k.det2[2]); for (let i = 32; i < 48; i += 3) t.p(i, H - 24, k.det[0]);
  degrau(k, 32, 16);
  return fim(k, { luzes: [[40, H - 6, 18]] });
};
P.estacao = (x) => {
  const k = kit(x), { t, W, H } = k;
  const { yP, yT } = casa(k, { portaX: 66, janelas: [8, 28, 90, 110], tAlt: 30, bar: k.det2, recuo: 3 });
  // corpo central com frontão e relógio
  parede(k, 46, yT + 4, 36, yP - yT + 6, k.par);
  for (let j = 0; j < 16; j++) { const m = Math.round(j * 1.3); t.ret(64 - m, yT - 11 + j, m * 2, 1, k.tel[1]); t.p(64 - m, yT - 11 + j, k.tel[2]); t.p(63 + m, yT - 11 + j, k.tel[0]); }
  t.ret(43, yT + 5, 42, 2, k.tel[0]);
  t.elipse(64, yT + 16, 6, 6, k.det[0]); t.elipse(64, yT + 16, 5, 5, k.br); t.ret(64, yT + 12, 1, 5, k.k); t.ret(64, yT + 16, 3, 1, k.k);
  // marquise de madeira sobre a plataforma
  telhado(k, 0, yP + 2, W, 7, k.mad, { estilo: 'liso', recuo: 0 });
  for (let i = 2; i < W - 2; i += 4) t.p(i, yP + 9, k.mad[0]);
  for (const px of [3, 42, 84, W - 6]) { t.ret(px, yP + 9, 3, 16, k.met[1]); t.ret(px, yP + 9, 1, 16, k.met[2]); t.ret(px + 2, yP + 9, 1, 16, k.met[0]); }
  t.ret(50, yP - 6, 28, 7, k.det[1]); t.ret(50, yP - 6, 28, 1, k.det[2]); for (let i = 53; i < 76; i += 3) t.ret(i, yP - 4, 2, 3, k.br);
  return fim(k, { luzes: [[72, H - 6, 20], [20, H - 8, 12], [108, H - 8, 12]] });
};
P.mercado = (x) => {
  const k = kit(x), { t, W, H } = k;
  const { yP } = casa(k, { portaX: 50, janelas: [], tAlt: 30, bar: k.det2, recuo: 3 });
  const cores: Rampa[] = [k.det, k.det2];
  [[3, 40], [66, 27]].forEach(([bx, larg], n) => {
    const r = cores[n];
    for (let i = 0; i < larg; i++) for (let j = 0; j < 9; j++) t.p(bx + i, yP + 2 + j, ((i / 4) | 0) % 2 ? (j > 6 ? k.par[0] : k.br) : j > 6 ? r[0] : j === 0 ? r[2] : r[1]);
    t.caixa(bx, H - 12, larg, 11, k.mad);
    for (let i = 2; i < larg - 3; i += 5) { const cor = [k.c('X'), k.c('y'), k.c('v'), k.c('e'), k.c('o')][((i / 5) | 0 + n * 2) % 5]; t.ret(bx + i, H - 14, 4, 3, cor); t.p(bx + i + 1, H - 15, cor); t.p(bx + i, H - 14, k.br); }
    t.ret(bx, yP + 11, 1, 14, k.mad[2]); t.ret(bx + larg - 1, yP + 11, 1, 14, k.mad[0]);
  });
  return fim(k, { luzes: [[56, H - 4, 14], [22, H - 10, 14]] });
};
P.oficina = (x) => {
  const k = kit(x), { t, W, H } = k;
  const { yP, yT } = casa(k, { material: 'tijolo', par: k.tel, tel: k.met, estilo: 'zinco', portaX: 34, janelas: [], tAlt: 30, pAlt: 30 });
  // portão de enrolar no lugar da porta e janela basculante
  t.ret(28, H - 24, 24, 23, k.met[0]); for (let j = 0; j < 21; j++) t.ret(29, H - 23 + j, 22, 1, j % 3 === 2 ? k.met[0] : j % 3 === 0 ? k.met[2] : k.met[1]);
  t.ret(36, H - 9, 8, 8, k.k); t.ret(37, H - 8, 6, 7, hex('#3a2c3a'));
  janela(k, 60, yP + 8, 12, 8, k.met); janela(k, 8, yP + 8, 12, 8, k.met);
  emblema(k, 40, yT + 20, k.det2, ENGRENAGEM5, k.k);
  t.ret(5, H - 8, 6, 7, k.met[1]); t.ret(5, H - 8, 6, 1, k.met[2]); t.ret(5, H - 5, 6, 1, k.tel[0]);
  return fim(k, { luzes: [[40, H - 5, 16]] });
};
P.observatorio = (x) => {
  const k = kit(x), { t, W, H } = k;
  const yP = H - 1 - 40;
  // torre redonda: sombreamento em faixas verticais
  for (let i = 4; i < W - 4; i++) { const f = (i - 4) / (W - 9); const tom = f < 0.18 ? 2 : f > 0.7 ? 0 : 1; t.ret(i, yP, 1, 40, k.par[tom]); }
  for (let j = 8; j < 40; j += 8) for (let i = 4; i < W - 4; i += 2) t.p(i, yP + j, k.par[0]);
  t.ret(4, H - 6, W - 8, 5, k.ped[1]); t.ret(4, H - 6, W - 8, 1, k.ped[2]);
  t.esfera(W / 2, yP, W / 2 - 3, 24, [k.met[0], k.met[1], k.met[2], k.br]);
  t.ret(0, yP + 1, W, 30, VAZIO);
  for (let i = 4; i < W - 4; i++) { const f = (i - 4) / (W - 9); t.ret(i, yP, 1, 40, k.par[f < 0.18 ? 2 : f > 0.7 ? 0 : 1]); }
  t.ret(3, yP - 1, W - 6, 3, k.det[1]); t.ret(3, yP - 1, W - 6, 1, k.det[2]); t.ret(3, yP + 1, W - 6, 1, k.det[0]);
  // fenda da cúpula e luneta
  t.ret(36, yP - 22, 6, 21, k.k); t.ret(37, yP - 21, 4, 19, hex('#2a2440'));
  t.linha(39, yP - 10, 50, yP - 24, k.det2[1], 3); t.linha(38, yP - 10, 49, yP - 24, k.det2[2], 1); t.ret(49, yP - 27, 4, 3, k.det2[0]);
  for (const jx of [10, 44]) janela(k, jx, yP + 8, 8, 10, k.det, { arco: true });
  t.ret(4, H - 6, W - 8, 5, k.ped[1]); t.ret(4, H - 6, W - 8, 1, k.ped[2]);
  porta(k, 18, H - 1 - 18, 12, 17, k.det, true);
  return fim(k, { luzes: [[24, H - 4, 12]] });
};
P.forja = (x) => {
  const k = kit(x), { t, H } = k;
  const { yP, yT } = casa(k, { material: 'tijolo', par: k.ped, portaX: 18, portaCor: k.mad, janelas: [], tAlt: 32, chamine: 46 });
  chamine(k, 46, yT - 12, 20, k.ped);
  // fornalha acesa
  t.ret(38, H - 18, 18, 17, k.ped[0]); t.ret(40, H - 15, 14, 13, k.k);
  for (let i = 0; i < 12; i++) for (let j = 0; j < 9; j++) if (j > 3 - (i % 3) || (i > 3 && i < 8)) t.p(41 + i, H - 11 + j, j > 5 ? k.luz : (i + j) % 3 ? k.c('o') : k.c('X'));
  t.ret(40, H - 15, 14, 1, k.ped[2]);
  // bigorna na frente
  t.ret(4, H - 6, 8, 2, k.met[1]); t.ret(3, H - 8, 10, 2, k.met[2]); t.ret(6, H - 4, 4, 3, k.met[0]);
  void yP;
  return fim(k, { luzes: [[47, H - 6, 20], [24, H - 4, 10]] });
};
P.igreja = (x) => {
  const k = kit(x), { t, W, H } = k;
  const yP = H - 1 - 44;
  parede(k, 3, yP, W - 6, 44, k.par);
  // frontão curvo colonial
  for (let j = 0; j < 14; j++) { const m = Math.round(29 * Math.sqrt(1 - Math.pow(1 - j / 14, 2))); t.ret(32 - m, yP - 14 + j, m * 2, 1, k.par[1]); t.p(32 - m, yP - 14 + j, k.par[2]); t.ret(31 + m - 1, yP - 14 + j, 2, 1, k.par[0]); }
  t.ret(3, yP, W - 6, 2, k.det[1]); t.ret(3, yP + 2, W - 6, 1, k.det[0]);
  t.ret(3, yP, 3, 44, k.det[1]); t.ret(W - 6, yP, 3, 44, k.det[0]);
  // torre do sino com telhadinho e cruz
  t.ret(22, yP - 42, 20, 32, k.par[1]); t.ret(22, yP - 42, 1, 32, k.par[2]); t.ret(39, yP - 42, 3, 32, k.par[0]);
  t.ret(27, yP - 36, 10, 13, k.det[0]); t.ret(28, yP - 35, 8, 12, hex('#2a2440')); t.ret(28, yP - 36, 8, 1, k.det[2]);
  t.elipse(32, yP - 29, 3, 3, k.det2[1]); t.p(31, yP - 31, k.det2[2]); t.ret(32, yP - 26, 1, 2, k.det2[0]);
  t.ret(20, yP - 22, 24, 2, k.det[1]); t.ret(20, yP - 20, 24, 1, k.det[0]);
  for (let j = 0; j < 10; j++) t.ret(21 + j, yP - 52 + j, 22 - j * 2, 1, j % 3 === 2 ? k.tel[0] : k.tel[1]);
  for (let j = 0; j < 10; j++) t.p(21 + j, yP - 43 - j + 0, k.tel[2]);
  telhado(k, 20, yP - 45, 24, 4, k.tel, { recuo: 1 });
  t.ret(31, yP - 62, 2, 10, k.det2[1]); t.ret(28, yP - 59, 8, 2, k.det2[1]); t.p(31, yP - 62, k.det2[2]);
  // óculo, porta em arco e janelas
  t.elipse(32, yP + 10, 4, 4, k.det[0]); t.elipse(32, yP + 10, 3, 3, k.vidro); t.p(31, yP + 9, k.br);
  janela(k, 8, yP + 18, 7, 12, k.det, { arco: true }); janela(k, W - 15, yP + 18, 7, 12, k.det, { arco: true });
  porta(k, 18, H - 1 - 21, 12, 20, k.det, true);
  t.ret(14, H - 3, 20, 3, k.ped[2]); t.ret(14, H - 1, 20, 1, k.ped[0]);
  return fim(k, { luzes: [[24, H - 5, 14]] });
};
P.farol = (x) => {
  const k = kit(x), { t, W, H } = k;
  const verm = k.tel;
  for (let y = 22; y < H - 6; y++) {
    const u = (y - 22) / (H - 28), meia = Math.round(8 + 5 * u);
    for (let i = -meia; i <= meia; i++) {
      const f = (i + meia) / (meia * 2), faixa = ((y - 22) / 14 | 0) % 2 === 0;
      const r = faixa ? verm : k.par;
      t.p(16 + i, y, r[f < 0.22 ? 2 : f > 0.68 ? 0 : 1]);
    }
  }
  t.ret(1, H - 7, W - 2, 6, k.ped[1]); t.ret(1, H - 7, W - 2, 1, k.ped[2]); t.ret(1, H - 2, W - 2, 1, k.ped[0]);
  // sacada, lanterna e cúpula
  t.ret(5, 20, 22, 3, k.met[1]); t.ret(5, 20, 22, 1, k.met[2]); for (let i = 5; i < 27; i += 3) t.ret(i, 16, 1, 4, k.met[0]); t.ret(5, 15, 22, 1, k.met[2]);
  t.ret(10, 8, 12, 12, k.met[0]); t.ret(11, 9, 10, 10, k.luz); t.ret(15, 9, 2, 10, k.br); t.ret(13, 9, 1, 10, k.met[1]); t.ret(18, 9, 1, 10, k.met[1]);
  for (let j = 0; j < 6; j++) t.ret(10 + j, 7 - j, 12 - j * 2, 1, j === 5 ? verm[2] : verm[1]); t.ret(15, 0, 2, 2, k.met[2]);
  janela(k, 13, 44, 6, 8, k.det, { arco: true }); janela(k, 13, 70, 6, 8, k.det, { arco: true });
  porta(k, 2, H - 1 - 17, 12, 16, k.det, true);
  return fim(k, { luzes: [[16, 14, 30], [8, H - 4, 10]] });
};
P['usina-fachada'] = (x) => {
  const k = kit(x), { t, W, H } = k;
  const yP = H - 1 - 56, tij = k.tel;
  for (const [cx, alt] of [[14, 44], [100, 34]] as [number, number][]) {
    for (let j = 0; j < alt + 20; j++) for (let i = 0; i < 10; i++) t.p(cx + i, yP - alt + j, (j % 12 < 3) ? k.par[i < 2 ? 2 : i > 6 ? 0 : 1] : tij[i < 2 ? 2 : i > 6 ? 0 : 1]);
    t.ret(cx - 1, yP - alt - 2, 12, 3, k.met[1]); t.ret(cx - 1, yP - alt - 2, 12, 1, k.met[2]);
  }
  tijolo(k, 2, yP, W - 4, 56, tij);
  // dente de serra do telhado fabril
  for (let s = 0; s < 4; s++) for (let j = 0; j < 14; j++) { t.ret(30 + s * 17, yP - 14 + j, j + 2, 1, k.met[1]); t.p(30 + s * 17, yP - 14 + j, k.met[2]); t.p(30 + s * 17 + j + 1, yP - 14 + j, k.met[0]); if (j > 3 && j < 12) t.ret(30 + s * 17 + 1, yP - 14 + j, Math.min(3, j - 2), 1, k.vidro); }
  t.ret(0, yP, W, 3, k.ped[1]); t.ret(0, yP, W, 1, k.ped[2]); t.ret(0, yP + 3, W, 1, k.ped[0]);
  for (let jx = 8; jx < W - 16; jx += 18) { if (jx > 50 && jx < 76) continue; for (const jy of [10, 30]) { t.ret(jx, yP + jy, 12, 12, k.met[0]); t.ret(jx + 1, yP + jy + 1, 10, 10, k.vidro); t.ret(jx + 4, yP + jy + 1, 1, 10, k.met[0]); t.ret(jx + 8, yP + jy + 1, 1, 10, k.met[0]); t.ret(jx + 1, yP + jy + 5, 10, 1, k.met[0]); } }
  // portão de ferro e placa de raio
  t.ret(56, H - 30, 32, 29, k.met[0]); for (let i = 0; i < 30; i++) t.ret(57 + i, H - 29, 1, 28, i % 5 === 4 ? k.met[0] : i % 5 === 0 ? k.met[2] : k.met[1]);
  t.ret(66, H - 13, 12, 12, k.k); t.ret(67, H - 12, 10, 11, hex('#2a2440'));
  t.ret(62, H - 40, 20, 8, k.det2[1]); t.ret(62, H - 40, 20, 1, k.det2[2]);
  for (const [i, j] of [[73, 0], [72, 1], [71, 2], [70, 3], [71, 3], [72, 3], [73, 3], [72, 4], [71, 5], [70, 6]]) t.p(i, H - 39 + j, k.k);
  return fim(k, { luzes: [[72, H - 6, 22]] });
};
function boca(k: K, madeira: boolean) {
  const { t, W, H } = k, r = ['r', 'R', 'q', 'Q'].map(k.c);
  t.esfera(W / 2, H - 4, W / 2 - 1, H - 10, r);
  t.esfera(10, H - 8, 9, 12, r); t.esfera(W - 10, H - 9, 9, 13, r);
  for (let j = 0; j < 22; j++) { const m = Math.round(9 * Math.sqrt(1 - Math.pow(Math.max(0, 1 - j / 9), 2))); t.ret(W / 2 - m, H - 23 + j, m * 2, 1, j < 3 ? hex('#3a2c48') : hex('#15121f')); }
  if (madeira) {
    t.ret(13, H - 25, 3, 24, k.mad[1]); t.ret(13, H - 25, 1, 24, k.mad[2]); t.ret(32, H - 25, 3, 24, k.mad[1]); t.ret(34, H - 25, 1, 24, k.mad[0]);
    t.ret(11, H - 28, 26, 4, k.mad[1]); t.ret(11, H - 28, 26, 1, k.mad[2]); t.ret(11, H - 25, 26, 1, k.mad[0]);
    for (let j = 0; j < 8; j += 3) { t.ret(19, H - 2 - j, 10, 1, k.mad[0]); } t.ret(20, H - 9, 1, 9, k.met[2]); t.ret(27, H - 9, 1, 9, k.met[2]);
    lampiao(k, 22, H - 24);
  }
  t.ret(0, H - 1, W, 1, VAZIO);
}
P['mina-entrada'] = (x) => { const k = kit(x); boca(k, true); return fim(k, { sombra: 'elipse', luzes: [[24, k.H - 16, 14]] }); };
P['caverna-entrada'] = (x) => { const k = kit(x); boca(k, false); k.t.manchar(8, k.H - 30, 8, 5, k.c('F'), ['R', 'q', 'Q'].map(k.c)); k.t.manchar(38, k.H - 28, 7, 4, k.c('v'), ['R', 'q', 'Q'].map(k.c)); return fim(k, { sombra: 'elipse' }); };
P.coreto = (x) => {
  const k = kit(x), { t, W, H } = k;
  // base de pedra, gradil, colunas finas e telhado cônico com lambrequim
  t.ret(3, H - 12, W - 6, 11, k.ped[1]); t.ret(3, H - 12, W - 6, 2, k.ped[2]); t.ret(3, H - 2, W - 6, 1, k.ped[0]); t.ret(W - 10, H - 10, 7, 9, k.ped[0]);
  t.ret(18, H - 8, 12, 7, k.ped[0]); for (let j = 0; j < 3; j++) t.ret(17 - j, H - 3 + j - 3, 14 + j * 2, 1, k.ped[2]);
  t.ret(4, H - 36, W - 8, 24, hex('#2f3350'));
  for (let i = 5; i < W - 5; i += 3) t.ret(i, H - 21, 1, 9, k.det[1]);
  t.ret(4, H - 22, W - 8, 1, k.det[2]); t.ret(4, H - 17, W - 8, 1, k.det[0]);
  for (const cx of [4, 15, 30, W - 7]) { t.ret(cx, H - 44, 3, 32, k.par[1]); t.ret(cx, H - 44, 1, 32, k.par[2]); t.ret(cx + 2, H - 44, 1, 32, k.par[0]); }
  for (let j = 0; j < 22; j++) { const m = Math.round(4 + j * 0.95); for (let i = -m; i <= m; i++) { const f = (i + m) / (m * 2); const seg = Math.floor(f * 5); t.p(24 + i, H - 66 + j, k.tel[(seg === 0 || seg === 1) ? 2 : seg === 4 ? 0 : 1]); if (Math.abs(f * 5 - Math.round(f * 5)) < 0.06 && j > 2) t.p(24 + i, H - 66 + j, k.tel[0]); } }
  for (let i = 0; i < W - 2; i++) t.ret(1 + i, H - 44, 1, i % 4 < 2 ? 3 : 2, i % 4 < 2 ? k.det2[1] : k.det2[0]);
  t.ret(1, H - 45, W - 2, 1, k.det2[2]);
  t.ret(23, H - 71, 2, 5, k.det2[1]); t.p(23, H - 72, k.det2[2]);
  lampiao(k, 22, H - 40);
  return fim(k, { luzes: [[24, H - 30, 22]] });
};
P.cais = (x) => {
  const k = kit(x), { t, W, H } = k;
  for (let j = 0; j < H - 4; j++) for (let i = 0; i < W; i++) t.p(i, j, i % 4 === 3 ? k.mad[0] : (i % 4 === 0 && (j + i) % 9 < 5) ? k.mad[2] : k.mad[1]);
  t.ret(0, 0, W, 1, k.mad[2]); t.ret(0, H - 5, W, 2, k.mad[0]);
  for (const px of [2, 20, 40, W - 6]) { t.ret(px, H - 4, 4, 4, k.mad[0]); t.ret(px, H - 4, 1, 3, k.mad[1]); t.ret(px - 1, H - 1, 6, 1, k.c('e')); }
  for (const px of [1, W - 6]) { t.ret(px, 2, 5, 6, k.met[0]); t.ret(px, 1, 5, 2, k.met[1]); t.p(px + 1, 1, k.met[2]); }
  t.linha(6, 5, 16, 9, k.par[0]); t.linha(16, 9, 22, 6, k.par[0]);
  return { img: t.img, sombra: 'nenhuma' };
};
function casco(k: K, x0: number, y0: number, w: number, h: number, cor: Rampa, faixa: Rampa) {
  const { t } = k;
  for (let j = 0; j < h; j++) {
    const u = j / (h - 1), ins = Math.round(u * u * 5);
    for (let i = ins; i < w - ins * 0.6; i++) {
      const proa = i > w - 6 - ins ? 1 : 0;
      t.p(x0 + i, y0 + j, j < 2 ? faixa[j === 0 ? 2 : 1] : j === 2 ? k.br : cor[j > h - 4 ? 0 : (i + j) % 9 === 0 ? 2 : 1 - proa * 0 ]);
    }
  }
  for (let i = 2; i < w - 2; i += 3) t.p(x0 + i, y0 + h, k.c('E'));
}
P.saveiro = (x) => {
  const k = kit(x), { t, W, H } = k;
  // mastro, vela içada e bandeirola
  t.ret(38, 6, 2, H - 26, k.mad[1]); t.ret(38, 6, 1, H - 26, k.mad[2]);
  for (let j = 0; j < 46; j++) { const larg = Math.round(4 + j * 0.62); for (let i = 0; i < larg; i++) t.p(41 + i, 10 + j, i > larg - 3 ? k.par[0] : (j % 9 === 8) ? k.par[0] : i < 2 ? k.br : k.par[1]); }
  for (let j = 0; j < 30; j++) { const larg = Math.round(3 + j * 0.7); for (let i = 0; i < larg; i++) t.p(36 - i, 24 + j, i > larg - 3 ? k.det2[0] : j % 8 === 7 ? k.det2[0] : k.det2[1]); }
  t.ret(40, 2, 7, 4, k.c('X')); t.p(46, 3, VAZIO); t.p(46, 4, VAZIO);
  t.linha(39, 8, 8, H - 20, k.mad[0]); t.linha(40, 8, W - 6, H - 20, k.mad[0]);
  // cabine e casco
  t.caixa(16, H - 28, 18, 10, k.par); janela(k, 19, H - 26, 5, 5, k.det); janela(k, 27, H - 26, 5, 5, k.det); t.ret(15, H - 30, 20, 2, k.tel[1]); t.ret(15, H - 30, 20, 1, k.tel[2]);
  casco(k, 2, H - 19, W - 4, 17, k.det, k.det2);
  t.ret(2, H - 1, W, 1, VAZIO);
  return fim(k, { sombra: 'nenhuma', luzes: [[25, H - 22, 12]] });
};
P.barco = (x) => {
  const k = kit(x), { t, W, H } = k;
  casco(k, 2, H - 16, W - 4, 14, k.det2, k.det);
  t.ret(8, H - 15, W - 18, 3, k.mad[0]); t.ret(14, H - 15, 3, 3, k.mad[2]); t.ret(26, H - 15, 3, 3, k.mad[2]);
  t.ret(20, H - 26, 2, 12, k.mad[1]); t.ret(10, H - 22, 22, 1, k.mad[0]);
  for (let i = 0; i < 9; i++) t.ret(11 + i, H - 21, 1, 5 - (i >> 1), k.c('e'));
  t.ret(0, H - 1, W, 1, VAZIO);
  return fim(k, { sombra: 'nenhuma' });
};
P.jangada = (x) => {
  const k = kit(x), { t, W, H } = k;
  for (let j = 0; j < 9; j++) for (let i = 2 + (j % 2); i < W - 3 - (j % 2); i++) t.p(i, H - 11 + j, j % 3 === 2 ? k.mad[0] : j % 3 === 0 ? k.mad[2] : k.mad[1]);
  t.ret(8, H - 12, 3, 10, k.mad[0]); t.ret(34, H - 12, 3, 10, k.mad[0]);
  t.ret(22, 4, 2, H - 14, k.mad[1]); t.ret(22, 4, 1, H - 14, k.mad[2]);
  for (let j = 0; j < 30; j++) { const larg = Math.round(1 + j * 0.62); for (let i = 0; i < larg; i++) t.p(25 + i, 6 + j, i >= larg - 2 ? k.par[0] : j % 10 === 9 ? k.par[0] : i === 0 ? k.br : k.par[1]); }
  t.ret(24, 36, 20, 1, k.mad[0]);
  t.caixa(12, H - 15, 7, 5, k.mad); t.ret(30, H - 14, 4, 3, k.det2[1]);
  for (let i = 3; i < W - 3; i += 3) t.p(i, H - 2, k.c('E'));
  t.ret(0, H - 1, W, 1, VAZIO);
  return fim(k, { sombra: 'nenhuma' });
};
P.canoa = (x) => {
  const k = kit(x), { t, W, H } = k;
  for (let j = 0; j < 8; j++) { const ins = j < 2 ? 2 - j : j > 5 ? (j - 5) * 2 : 0; for (let i = 1 + ins; i < W - 1 - ins; i++) t.p(i, H - 10 + j, j === 0 ? k.mad[2] : j < 3 ? k.mad[0] : j > 5 ? k.mad[0] : k.mad[1]); }
  t.ret(5, H - 9, W - 10, 2, hex('#3a2a2a')); t.ret(12, H - 9, 2, 2, k.mad[2]); t.ret(20, H - 9, 2, 2, k.mad[2]);
  t.linha(8, H - 13, 24, H - 8, k.mad[2]); t.ret(23, H - 9, 3, 3, k.mad[1]);
  return fim(k, { sombra: 'nenhuma' });
};
P.trem = (x) => {
  const k = kit(x), { t, W, H } = k;
  const verde = rampa('#1c5a4a', '#2e8a62', '#62c088');
  // vagão de passageiros
  t.caixa(2, H - 26, 60, 18, k.det2); t.ret(1, H - 29, 62, 4, k.tel[1]); t.ret(1, H - 29, 62, 1, k.tel[2]); t.ret(1, H - 26, 62, 1, k.tel[0]);
  for (let i = 0; i < 5; i++) { t.ret(6 + i * 11, H - 22, 8, 7, k.det[0]); t.ret(7 + i * 11, H - 21, 6, 5, k.vidro); t.p(8 + i * 11, H - 20, k.br); }
  t.ret(2, H - 12, 60, 2, k.tel[1]);
  // locomotiva: caldeira, cabine, chaminé e limpa-trilhos
  t.caixa(66, H - 30, 20, 22, verde); t.ret(65, H - 33, 22, 4, k.tel[1]); t.ret(65, H - 33, 22, 1, k.tel[2]); t.ret(70, H - 26, 10, 8, k.det[0]); t.ret(71, H - 25, 8, 6, k.vidro); t.p(72, H - 24, k.br);
  for (let j = 0; j < 14; j++) for (let i = 0; i < 34; i++) t.p(86 + i, H - 23 + j, j < 3 ? verde[2] : j > 10 ? verde[0] : i % 11 === 10 ? k.det2[1] : verde[1]);
  t.ret(104, H - 32, 6, 10, k.met[0]); t.ret(103, H - 34, 8, 3, k.met[1]); t.ret(103, H - 34, 8, 1, k.met[2]); t.elipse(94, H - 25, 3, 2, k.det2[1]);
  t.ret(118, H - 20, 4, 6, k.luz); t.ret(120, H - 23, 3, 14, k.met[0]);
  for (let j = 0; j < 7; j++) t.ret(120, H - 9 + j, 2 + j, 1, k.met[1]);
  // rodas e truques
  t.ret(2, H - 10, W - 8, 3, k.met[0]);
  for (const rx of [10, 22, 42, 54, 72, 90, 102, 112]) { t.elipse(rx, H - 5, 4, 4, k.k); t.elipse(rx, H - 5, 3, 3, k.met[1]); t.p(rx, H - 5, k.met[2]); t.p(rx - 1, H - 6, k.met[2]); }
  t.ret(88, H - 6, 26, 1, k.tel[2]);
  return fim(k, { luzes: [[124, H - 12, 16]] });
};
P.placa = (x) => {
  const k = kit(x), { t } = k;
  t.ret(7, 8, 2, 7, k.mad[0]); t.ret(7, 8, 1, 7, k.mad[1]);
  t.caixa(2, 2, 12, 8, k.mad); t.ret(4, 4, 8, 1, k.mad[0]); t.ret(4, 6, 6, 1, k.mad[0]);
  return fim(k, { sombra: 'elipse' });
};
P.poste = (x) => {
  const k = kit(x), { t, H } = k;
  t.ret(7, 12, 2, H - 14, k.met[1]); t.ret(7, 12, 1, H - 14, k.met[2]); t.ret(5, H - 4, 6, 3, k.met[0]); t.ret(6, H - 5, 4, 1, k.met[1]);
  t.ret(6, 20, 4, 1, k.met[0]);
  t.ret(5, 3, 6, 1, k.met[0]); t.ret(4, 4, 8, 1, k.met[1]); t.ret(5, 5, 6, 6, k.luz); t.ret(7, 6, 2, 3, k.br); t.ret(5, 11, 6, 1, k.met[0]); t.ret(7, 1, 2, 2, k.met[1]);
  t.ret(5, 5, 1, 6, k.met[0]); t.ret(10, 5, 1, 6, k.met[0]);
  return fim(k, { sombra: 'elipse', luzes: [[8, H - 6, 30], [8, 8, 9]] });
};
P.banco = (x) => {
  const k = kit(x), { t, W } = k;
  t.ret(3, 3, W - 6, 2, k.mad[2]); t.ret(3, 6, W - 6, 2, k.mad[1]); t.ret(2, 9, W - 4, 3, k.mad[1]); t.ret(2, 9, W - 4, 1, k.mad[2]); t.ret(2, 11, W - 4, 1, k.mad[0]);
  for (const px of [4, W - 6]) { t.ret(px, 3, 2, 12, k.met[0]); t.p(px, 3, k.met[2]); }
  return fim(k, { sombra: 'elipse' });
};
P.fonte = (x) => {
  const k = kit(x), { W, H } = k;
  const quadros: Img[] = [];
  for (let f = 0; f < 4; f++) {
    const kk = kit(x), t = kk.t;
    t.esfera(W / 2, H - 11, 15, 9, [k.ped[0], k.ped[1], k.ped[2], k.br]);
    t.elipse(W / 2, H - 13, 12, 6, k.c('A'));
    for (let i = -10; i <= 10; i++) if ((i + f * 2 + 40) % 5 === 0) t.p(W / 2 + i, H - 13 + ((i * i) % 3) - 1, k.c('E')); else if ((i + f + 40) % 4 === 0) t.p(W / 2 + i, H - 11, k.c('e'));
    t.ret(W / 2 - 2, H - 30, 4, 18, k.ped[1]); t.ret(W / 2 - 2, H - 30, 1, 18, k.ped[2]); t.ret(W / 2 + 1, H - 30, 1, 18, k.ped[0]);
    t.esfera(W / 2, H - 30, 7, 3, [k.ped[0], k.ped[1], k.ped[2]]); t.elipse(W / 2, H - 31, 5, 1, k.c('e'));
    t.esfera(W / 2, H - 36, 2, 2, [k.ped[0], k.ped[1], k.ped[2]]);
    for (const lado of [-1, 1]) for (let j = 0; j < 16; j++) { const xx = W / 2 + lado * (6 + Math.round(Math.sqrt(j) * 1.2)); if ((j + f) % 4 !== 3) t.p(xx, H - 29 + j, (j + f) % 4 === 0 ? k.c('E') : k.c('e')); }
    t.contornar(k.k);
    quadros.push(t.img);
  }
  return { img: quadros[0], quadros, sombra: 'elipse' };
};
P.fogueira = (x) => {
  const k = kit(x);
  const quadros: Img[] = [];
  const chamas = [
    ['......o.....', '.....oX.....', '....oXXo....', '...oXyXXo...', '...XyyyXX...', '..oXywyyXo..', '..XXywwyXX..', '..XyywwyyX..', '...XyyyyX...'],
    ['.....o......', '.....Xo.....', '....XXo.....', '...oXyXo....', '..oXyyXXo...', '..XXywyXX...', '..XyywwyXo..', '..XXywwyyX..', '...XyyyyX...'],
    ['.......o....', '......oX....', '....o.XXo...', '...oXXyXo...', '...XXyyXX...', '..oXyywyXo..', '..XXywwyXX..', '..XyywwyyX..', '...XyyyyX...'],
    ['......o.....', '....o.Xo....', '....XoXX....', '...oXyyXo...', '..oXXyyXX...', '..XXyywyXo..', '..XyywwyXX..', '..XXywwyyX..', '...XyyyyX...'],
  ];
  for (let f = 0; f < 4; f++) {
    const kk = kit(x), t = kk.t;
    t.linha(2, 14, 13, 11, k.mad[1], 2); t.linha(13, 14, 2, 11, k.mad[0], 2); t.p(2, 13, k.mad[2]); t.p(12, 10, k.mad[2]);
    const cor: Record<string, number> = { o: k.c('o'), X: k.c('X'), y: k.luz, w: k.br };
    chamas[f].forEach((l, j) => { for (let i = 0; i < l.length; i++) if (cor[l[i]] !== undefined) t.p(2 + i, 3 + j, cor[l[i]]); });
    t.contornar(k.k);
    quadros.push(t.img);
  }
  return { img: quadros[0], quadros, sombra: 'elipse', luzes: [[8, 10, 30]] };
};
P.estatua = (x) => {
  const k = kit(x), { t, H } = k, r = [k.ped[0], k.ped[1], k.ped[2], k.br];
  t.caixa(2, H - 9, 12, 8, k.ped); t.ret(1, H - 10, 14, 2, k.ped[2]); t.ret(5, H - 6, 6, 1, k.det2[1]);
  // guardião de capa com um pássaro no ombro
  t.esfera(8, H - 17, 4, 7, r); t.esfera(8, H - 25, 3, 3, r); t.ret(4, H - 20, 1, 8, k.ped[0]); t.linha(11, H - 20, 14, H - 26, k.ped[1]); t.esfera(13, H - 27, 2, 1.5, r); t.p(15, H - 27, k.det2[1]);
  return fim(k, { sombra: 'elipse' });
};
P.totem = (x) => {
  const k = kit(x), { t, H } = k;
  t.ret(4, 6, 8, H - 8, k.mad[1]); t.ret(4, 6, 2, H - 8, k.mad[2]); t.ret(10, 6, 2, H - 8, k.mad[0]);
  // três rostos entalhados e asas pintadas
  [8, 15, 22].forEach((y, i) => { const cor = [k.c('X'), k.c('y'), k.c('e')][i]; t.ret(4, y + 5, 8, 1, k.mad[0]); t.ret(5, y, 2, 2, k.br); t.ret(9, y, 2, 2, k.br); t.p(6, y + 1, k.k); t.p(9, y + 1, k.k); t.ret(6, y + 3, 4, 1, cor); t.p(4, y - 1, cor); t.p(11, y - 1, cor); });
  t.ret(1, 8, 3, 2, k.c('X')); t.ret(12, 8, 3, 2, k.c('X')); t.ret(0, 7, 2, 1, k.c('y')); t.ret(14, 7, 2, 1, k.c('y'));
  t.ret(5, 3, 6, 3, k.mad[1]); t.ret(7, 1, 2, 2, k.c('y'));
  return fim(k, { sombra: 'elipse' });
};
P.ninho = (x) => {
  const k = kit(x), { t } = k;
  t.esfera(8, 11, 7, 4, [k.mad[0], k.mad[1], k.mad[2]]); t.elipse(8, 10, 5, 2, k.mad[0]);
  for (const [i, j] of [[2, 9], [5, 13], [11, 13], [13, 10], [4, 8], [12, 8]]) t.p(i, j, k.mad[2]);
  t.esfera(6, 9, 2, 2, [k.par[0], k.par[1], k.br]); t.esfera(10, 9, 2, 2, [k.par[0], k.par[1], k.br]); t.p(10, 8, k.c('e')); t.p(6, 10, k.c('e'));
  return fim(k, { sombra: 'elipse' });
};
P.cupinzeiro = (x) => {
  const k = kit(x), { t, H } = k, r = ['t', 'T', 'U'].map(k.c);
  t.esfera(8, H - 7, 6, 7, r); t.esfera(7, H - 15, 4, 8, r); t.esfera(9, H - 21, 2.5, 5, r); t.esfera(4, H - 6, 3, 4, r);
  for (const [i, j] of [[7, H - 12], [9, H - 8], [5, H - 5], [8, H - 18], [10, H - 14]]) t.p(i, j, r[0]);
  return fim(k, { sombra: 'elipse' });
};
P.bromelia = (x) => {
  const k = kit(x), { t } = k, f = ['f', 'F', 'v', 'V'].map(k.c);
  for (const [dx, dy] of [[-7, -3], [7, -3], [-5, -8], [5, -8], [-7, 2], [7, 2], [0, -10]]) t.curva([8, 12], [8 + dx * 0.4, 12 + dy * 0.9], [8 + dx, 12 + dy], (px, py, u) => { t.p(px, py, u < 0.5 ? f[1] : f[2]); t.p(px, py + 1, f[0]); });
  t.ret(7, 6, 2, 6, k.c('X')); t.p(7, 5, k.c('p')); t.p(8, 4, k.c('p')); t.p(6, 7, k.c('p')); t.p(9, 8, k.c('p')); t.p(8, 6, k.c('y'));
  return fim(k, { sombra: 'elipse' });
};
P['tronco-caido'] = (x) => {
  const k = kit(x), { t, W } = k;
  t.ret(4, 5, W - 8, 9, k.mad[1]); t.ret(4, 5, W - 8, 2, k.mad[2]); t.ret(4, 11, W - 8, 3, k.mad[0]);
  for (let i = 8; i < W - 6; i += 5) t.ret(i, 7 + (i % 3), 3, 1, k.mad[0]);
  t.esfera(4, 9, 3, 4.5, [k.mad[0], k.mad[2], k.c('U')]); t.p(4, 9, k.mad[1]); t.p(3, 8, k.mad[1]);
  t.esfera(W - 5, 9, 3, 4.5, [k.mad[0], k.mad[1], k.mad[2]]);
  t.manchar(14, 5, 5, 2, k.c('v')); t.manchar(22, 6, 3, 1, k.c('F'));
  // cogumelos
  for (const [cx, cy] of [[10, 4], [24, 3]]) { t.ret(cx, cy, 1, 2, k.br); t.ret(cx - 1, cy - 1, 3, 1, k.c('X')); t.p(cx, cy - 2, k.c('o')); }
  return fim(k, { sombra: 'elipse' });
};
P['pedra-grande'] = (x) => {
  const k = kit(x), { t, W, H } = k, r = ['r', 'R', 'q', 'Q'].map(k.c);
  t.esfera(W / 2 - 1, H - 13, 14, 12, r); t.esfera(9, H - 8, 8, 7, r); t.esfera(W - 9, H - 9, 7, 8, r);
  t.linha(12, H - 20, 16, H - 12, r[0]); t.linha(16, H - 12, 14, H - 6, r[0]); t.linha(22, H - 22, 24, H - 16, r[0]);
  t.manchar(10, H - 22, 6, 3, k.c('F'), [r[2], r[3]]); t.manchar(9, H - 23, 3, 1, k.c('v'), [k.c('F')]);
  return fim(k, { sombra: 'elipse' });
};
/* árvores do catálogo: os mesmos pintores do tileset, encaixados na célula do objeto */
function arvoreObjeto(especie: string): PintorObjeto {
  return (x) => {
    const a = ARVORES[especie](x.c, x.spawn.x + x.spawn.y);
    const W = x.info.w * 16, H = (x.info.h + x.info.alto) * 16;
    // a copa pode ser mais larga que a célula: o sprite extrapola para os lados
    const img = new Img(Math.max(W, a.img.w), Math.max(H, a.img.h));
    img.colar(a.img, (img.w - a.img.w) >> 1, img.h - a.img.h);
    return { img, sombra: 'elipse' };
  };
}
for (const [nome, especie] of [['ipe-amarelo', 'ipe-amarelo'], ['ipe-roxo', 'ipe-roxo'], ['coqueiro', 'coqueiro'], ['araucaria', 'araucaria'], ['buriti', 'buriti'], ['cacto', 'mandacaru']]) P[nome] = arvoreObjeto(especie);

/* cuieira (Crescentia cujete, a árvore da cuia): copa torta e baixa com cabaças redondas penduradas; a cor do fruto vem
   do spawn (`cor`: amarela, preta, branca, verde, azul, vermelha, rosa) — cuias artesanais do spec 10A-6 */
const COR_CABACA: Record<string, [string, string, string]> = {
  amarela: ['#c98f1e', '#f9c22b', '#fff07a'], preta: ['#2a1f33', '#4a3a55', '#7a6a8a'], branca: ['#a8a8b8', '#e8e8f0', '#ffffff'],
  verde: ['#2f7a3a', '#6cc04a', '#b8ec7a'], azul: ['#2f4f9c', '#4f8ae0', '#9cd0f4'], vermelha: ['#9c2a2a', '#e0483c', '#f7a07a'], rosa: ['#a8407e', '#e58ad0', '#f7c4e0'],
};
P.cuieira = (x) => {
  const a = ARVORES.tortuosa(x.c, x.spawn.x + x.spawn.y);
  const W = Math.max(x.info.w * 16, a.img.w), H = Math.max((x.info.h + x.info.alto) * 16, a.img.h);
  const t = new Tela(W, H);
  t.img.colar(a.img, (W - a.img.w) >> 1, H - a.img.h);
  const r = (COR_CABACA[String(x.spawn.cor ?? 'verde')] ?? COR_CABACA.verde).map(hex) as Rampa, k = x.c('k');
  // quatro cabaças pendendo da copa (um fiozinho de cabo e o fruto contornado)
  const cx = W >> 1, base = H - a.img.h;
  for (const [dx, dy] of [[-9, 22], [7, 19], [-2, 27], [11, 26]] as [number, number][]) {
    const fx = cx + dx, fy = base + dy;
    t.p(fx, fy - 4, x.c('M'));
    t.elipse(fx, fy, 3.4, 3.2, k); t.esfera(fx, fy, 2.6, 2.4, r); t.p(fx - 1, fy - 1, r[2]);
  }
  return { img: t.img, sombra: 'elipse' };
};

export const PINTORES_EXTERIOR = P;
/** registro extra (interiores): nome → pintor; preenchido por tools/bake-maps.ts */
export const PINTORES_EXTRA: Record<string, PintorObjeto> = {};
/** props de vila e de campo (v2 do cenário): registrados por ./props */
export const PINTORES_PROPS: Record<string, PintorObjeto> = {};
export function pintarObjeto(nome: string, x: CtxObjeto): ObjetoPintado {
  const p = P[nome] ?? PINTORES_PROPS[nome] ?? PINTORES_EXTRA[nome];
  if (!p) throw new Error(`sem pintor para o objeto "${nome}"`);
  return p(x);
}

/* ============================== lugares solenes (Liga, Conselho, Encontro das Águas, vulcão) ============================== */
/** cor cerimonial do spawn: rampa de quatro tons + emblema 7×7 */
const SOLENE: Record<string, { r: Rampa; emblema: string[] }> = {
  mar: { r: ['#16407c', '#2c74c4', '#62b4ec', '#d8f4ff'].map(hex), emblema: ['..###..', '.#...#.', '#..#..#', '#.##..#', '#....#.', '.####..', '#######'] },
  brasa: { r: ['#7c2018', '#cc4424', '#f4903c', '#ffe08c'].map(hex), emblema: ['...#...', '..##...', '..###.#', '.#####.', '###.###', '##...##', '.##.##.'] },
  nevoa: { r: ['#443070', '#7458ac', '#a892dc', '#ece0ff'].map(hex), emblema: ['.#####.', '#.....#', '#.###.#', '#.#.#.#', '#.#...#', '#..####', '.##....'] },
  pampa: { r: ['#6a4a1c', '#a87c2c', '#d8b858', '#fff0b0'].map(hex), emblema: ['.##.##.', '##...##', '#.....#', '#.....#', '#.....#', '##...##', '.#...#.'] },
  ouro: { r: ['#8a2434', '#c83c4c', '#f07868', '#ffe890'].map(hex), emblema: ['#..#..#', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '#..#..#'] },
  mata: { r: ['#1c5038', '#2e8450', '#68bc64', '#d8f49c'].map(hex), emblema: ['....###', '..####.', '.#####.', '.###.#.', '###.##.', '.#.##..', '#......'] },
  ceu: { r: ['#3c5c9c', '#70a0dc', '#b4d8f8', '#ffffff'].map(hex), emblema: ['#.....#', '##...##', '.##.##.', '..###..', '...#...', '..###..', '.#...#.'] },
  terra: { r: ['#54382c', '#8c6044', '#bc9068', '#f0d8a4'].map(hex), emblema: ['...#...', '..###..', '..#.#..', '.##..#.', '.#...##', '##....#', '#######'] },
};
const solene = (x: CtxObjeto) => SOLENE[String(x.spawn.cor ?? 'ouro')] ?? SOLENE.ouro;
const OURO: Rampa = ['#8a5c1c', '#d8a434', '#ffe890'].map(hex);
/** lava: [crosta, sombra, base, clara, brilho] */
const LAVA = ['#3a1c24', '#a02c1c', '#e0601c', '#ffa030', '#ffe878'].map(hex);
/** pedra clara das obras cerimoniais (cor da fachada do bioma) */
const marmore = (k: K): Rampa => [k.par[0], k.par[1], k.par[2]];
export const quatro = (x: CtxObjeto, fn: (k: K, f: number) => void, extra: Partial<ObjetoPintado> = {}, contorno = true): ObjetoPintado => {
  const quadros = [0, 1, 2, 3].map((f) => { const k = kit(x); fn(k, f); if (contorno) k.t.contornar(k.k); return k.t.img; });
  return { img: quadros[0], quadros, ...extra };
};
/** chama de `alt` px com a base em (cx, y); balança entre os quadros */
function chama(t: Tela, cx: number, y: number, larg: number, alt: number, f: number, r: Rampa) {
  for (let j = 0; j < alt; j++) {
    const u = j / alt, m = larg * (1 - u) * (0.75 + 0.45 * Math.sin(u * 3.1)), dx = Math.round([0, 1, 0, -1][(f + (j >> 2)) & 3] * u * 2);
    for (let i = -Math.ceil(m); i <= Math.ceil(m); i++) { const d = Math.abs(i) / Math.max(1, m); if (d > 1.05) continue; t.p(cx + i + dx, y - j, r[Math.max(0, Math.min(3, Math.round(3.2 - d * 1.9 - u * 1.7)))]); }
  }
  t.p(cx + [2, -2, 3, -1][f], y - alt - 1 - (f & 1), r[1]);
}
const fogo = (cor: { r: Rampa }): Rampa => (cor === SOLENE.nevoa || cor === SOLENE.mar || cor === SOLENE.ceu || cor === SOLENE.mata ? cor.r : [LAVA[1], LAVA[2], LAVA[3], LAVA[4]]);
function lavaEm(t: Tela, dentro: (x: number, y: number) => boolean, w: number, h: number, f: number) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (dentro(x, y)) {
    const v = Math.sin((x + f * 1.5) * 0.55 + Math.sin(y * 0.7) * 1.6) + Math.sin(y * 0.9 - f * 0.8 + x * 0.21);
    t.p(x, y, v > 1.35 ? LAVA[4] : v > 0.55 ? LAVA[3] : v > -1.1 ? LAVA[2] : LAVA[1]);
  }
}
P.estandarte = (x) => {
  const k = kit(x), { t, H } = k, s = solene(x), r = s.r;
  t.ret(7, 4, 2, H - 7, k.met[1]); t.ret(7, 4, 1, H - 7, k.met[2]); t.ret(4, H - 4, 8, 3, k.ped[1]); t.ret(4, H - 4, 8, 1, k.ped[2]); t.ret(4, H - 2, 8, 1, k.ped[0]);
  t.ret(1, 6, 14, 1, OURO[1]); t.p(1, 6, OURO[2]); t.ret(7, 1, 2, 3, OURO[1]); t.p(7, 1, OURO[2]);
  for (let j = 0; j < 27; j++) for (let i = 2; i < 14; i++) {
    if (j > 21 && Math.abs(i - 7.5) < (j - 21) * 1.05) continue; // ponta em rabo de andorinha
    t.p(i, 7 + j, i === 2 || i === 13 ? OURO[1] : i > 10 ? r[0] : i === 3 || (i + (j >> 3)) % 7 === 0 ? r[2] : r[1]);
  }
  s.emblema.forEach((l, j) => { for (let i = 0; i < 7; i++) if (l[i] === '#') t.p(4 + i, 12 + j, r[3]); });
  t.ret(3, 22, 10, 1, OURO[1]);
  return fim(k, { sombra: 'elipse' });
};
P.braseiro = (x) => {
  const cor = fogo(solene(x));
  return quatro(x, (k, f) => {
    const { t, H } = k, m = marmore(k);
    t.caixa(3, H - 5, 10, 4, k.ped); t.ret(5, H - 12, 6, 7, m[1]); t.ret(5, H - 12, 1, 7, m[2]); t.ret(9, H - 12, 2, 7, m[0]);
    chama(t, 8, H - 17, 5, 12, f, cor);
    for (let j = 0; j < 5; j++) t.ret(1 + j, H - 17 + j, 14 - j * 2, 1, j === 0 ? OURO[2] : j === 1 ? OURO[1] : j < 4 ? k.met[1] : k.met[0]);
    t.ret(3, H - 18, 10, 1, cor[2]); t.ret(5, H - 18, 5, 1, cor[3]);
  }, { sombra: 'elipse', luzes: [[8, 16, 42]] });
};
P.coluna = (x) => {
  const k = kit(x), { t, H } = k, m = marmore(k), topo = x.spawn.quebrada ? H - 20 : 5;
  for (let j = topo; j < H - 5; j++) for (let i = 3; i < 13; i++) { if (x.spawn.quebrada && j < topo + [3, 1, 0, 2, 4, 3, 5, 6, 4, 6][i - 3]) continue; t.p(i, j, i < 5 ? m[2] : i > 10 ? m[0] : (i & 1) ? k.par[0] : m[i < 8 ? 2 : 1]); }
  if (!x.spawn.quebrada) {
    t.ret(1, 1, 14, 3, m[1]); t.ret(1, 1, 14, 1, m[2]); t.ret(12, 2, 3, 2, m[0]); t.ret(2, 4, 12, 2, m[1]); t.ret(2, 5, 12, 1, m[0]);
    t.ret(3, 13, 10, 1, OURO[1]); t.ret(3, 13, 3, 1, OURO[2]);
  } else t.manchar(6, H - 14, 4, 3, k.c('F'), [m[1], m[2]]);
  t.ret(2, H - 6, 12, 2, m[1]); t.ret(2, H - 6, 12, 1, m[2]); t.ret(1, H - 4, 14, 3, m[1]); t.ret(1, H - 4, 14, 1, m[2]); t.ret(1, H - 2, 14, 1, m[0]);
  return fim(k, { sombra: 'caixa' });
};
P.medalhao = (x) => {
  // `aguas`: metade rio escuro, metade rio barrento
  const duas = x.spawn.cor === 'aguas', k = kit(x), { t, W } = k, s = duas ? SOLENE.mar : solene(x), barro = ['#8c6444', '#c8a078', '#e4c8a0', '#fcecd0'].map(hex), breu = ['#141a30', '#243452', '#46688c', '#a8c8d8'].map(hex), r = s.r, m = marmore(k), c = W / 2 - 0.5;
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
    const dx = i - c, dy = j - c, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), g8 = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 24);
    if (d > 39.3) continue;
    const r = duas ? (dx + Math.sin(dy * 0.3) * 3 < 0 ? breu : barro) : s.r;
    const junta = Math.abs((((a + Math.PI) / (Math.PI * 2)) * 24) % 1) < 0.07;
    let cor: number;
    if (d > 38) cor = k.ped[0];
    else if (d > 32) cor = junta ? k.ped[0] : d > 37 ? m[2] : g8 % 2 ? m[1] : m[0];
    else if (d > 30.5) cor = OURO[1];
    else if (d > 24) cor = g8 % 3 === 0 ? r[2] : junta ? r[0] : r[1];
    else if (d > 22.8) cor = OURO[1];
    else cor = duas ? r[(i + j * 3) % 11 === 0 ? 2 : 1] : (i + j * 3) % 23 === 0 ? m[2] : m[1];
    t.p(i, j, cor);
  }
  if (duas) { for (let j = 18; j < 62; j++) t.ret(Math.round(c - Math.sin((j - c) * 0.3) * 3), j, 2, 1, hex('#fff4d8')); return { img: t.img, sombra: 'nenhuma' }; }
  s.emblema.forEach((l, j) => { for (let i = 0; i < 7; i++) if (l[i] === '#') { t.ret(23 + i * 5, 23 + j * 5, 5, 5, r[1]); if (l[i - 1] !== '#') t.ret(23 + i * 5, 23 + j * 5, 1, 5, r[2]); if (s.emblema[j - 1]?.[i] !== '#') t.ret(23 + i * 5, 23 + j * 5, 5, 1, r[2]); if (s.emblema[j + 1]?.[i] !== '#') t.ret(23 + i * 5, 27 + j * 5, 5, 1, r[0]); } });
  return { img: t.img, sombra: 'nenhuma' };
};
P.passadeira = (x) => {
  const k = kit(x), { t, W, H } = k, r = solene(x).r;
  for (let j = 0; j < H; j++) for (let i = 3; i < W - 3; i++) {
    const b = Math.min(i - 3, W - 4 - i);
    t.p(i, j, b === 0 ? r[0] : b < 3 ? OURO[b === 1 ? 1 : (j & 3) === 0 ? 2 : 1] : b === 3 ? r[0] : Math.abs(i - 23.5) + Math.abs((j % 16) - 7.5) < 5 ? (Math.abs(i - 23.5) + Math.abs((j % 16) - 7.5) < 3 ? OURO[1] : r[2]) : (i * 3 + j * 5) % 13 === 0 ? r[2] : r[1]);
  }
  const pt = x.spawn.ponta;
  if (pt === 's') { t.ret(3, H - 5, W - 6, 1, OURO[1]); for (let i = 3; i < W - 3; i++) for (let j = H - 4; j < H; j++) t.p(i, j, j < H - 3 + (i & 1) * 2 ? OURO[(i >> 1) & 1 ? 1 : 2] : VAZIO); }
  if (pt === 'n') { t.ret(3, 4, W - 6, 1, OURO[1]); for (let i = 3; i < W - 3; i++) for (let j = 0; j < 4; j++) t.p(i, j, j >= 1 + (i & 1) * 2 ? OURO[(i >> 1) & 1 ? 1 : 2] : VAZIO); }
  return { img: t.img, sombra: 'nenhuma' };
};
P.altar = (x) => {
  const s = solene(x);
  return quatro(x, (k, f) => {
    const { t, W, H } = k, m = marmore(k);
    for (let d = 0; d < 3; d++) { const y = H - 7 - d * 7, i = d * 5; t.ret(1 + i, y, W - 2 - i * 2, 6, m[0]); t.ret(1 + i, y - 2, W - 2 - i * 2, 3, m[1]); t.ret(1 + i, y - 2, W - 2 - i * 2, 1, m[2]); for (let q = 5 + i; q < W - 4 - i; q += 9) t.ret(q, y + 1, 1, 5, k.ped[0]); }
    t.ret(13, H - 14, 22, 5, s.r[1]); t.ret(13, H - 14, 22, 1, OURO[1]); for (let q = 14; q < 34; q += 2) t.p(q, H - 9, OURO[1]);
    t.ret(16, H - 27, 16, 5, k.met[1]); t.ret(15, H - 28, 18, 2, OURO[1]); t.ret(15, H - 28, 18, 1, OURO[2]); t.ret(18, H - 22, 12, 1, k.met[0]);
    chama(t, 24, H - 29, 6, 12, f, fogo(s));
  }, { sombra: 'caixa', luzes: [[24, 16, 48]] });
};
P.cristal = (x) => {
  const k = kit(x), { t, H } = k, r = solene(x).r;
  const ponta = (cx: number, base: number, alt: number, l: number, inc: number) => { for (let j = 0; j < alt; j++) { const u = j / alt, m = u > 0.7 ? l * (1 - u) / 0.3 : l, ox = Math.round(inc * u); for (let i = -Math.ceil(m); i <= Math.ceil(m); i++) t.p(cx + i + ox, base - j, i < -m * 0.35 ? r[3] : i < m * 0.3 ? r[2] : i < m * 0.8 ? r[1] : r[0]); } };
  ponta(8, H - 3, 24, 3, 0); ponta(4, H - 3, 13, 2, -3); ponta(12, H - 3, 15, 2, 3);
  t.esfera(8, H - 3, 7, 2.5, [k.ped[0], k.ped[1], k.ped[2]]);
  return fim(k, { sombra: 'elipse', luzes: [[8, H - 12, 24]] });
};
P.concha = (x) => {
  const k = kit(x), { t, W, H } = k, r = ['#a86480', '#e8a8b4', '#ffdcd8', '#ffffff'].map(hex);
  for (let j = 0; j < 20; j++) for (let i = 0; i < W; i++) { const dx = i - 15.5, dy = 20 - j, d = Math.hypot(dx / 15, dy / 19); if (d > 1) continue; const a = Math.atan2(dy, dx) * 5.2; t.p(i, H - 26 + j, d > 0.93 ? r[2] : Math.sin(a * 2) > 0.55 ? r[0] : dx < -4 ? r[2] : r[1]); }
  t.esfera(15.5, H - 6, 14, 4.5, [r[0], r[1], r[2]]); t.elipse(15.5, H - 7, 11, 2.4, r[0]);
  t.esfera(16, H - 9, 3.4, 3.4, [hex('#8c9cc8'), hex('#d4e0f8'), r[3]]);
  return fim(k, { sombra: 'elipse' });
};
P.coral = (x) => {
  const k = kit(x), { t, H } = k, r = (x.spawn.cor === 'nevoa' ? SOLENE.nevoa.r : ['#9c2c50', '#e05070', '#ff98a0', '#ffe0dc'].map(hex));
  for (const [dx, alt] of [[-6, 14], [-3, 21], [1, 24], [4, 18], [7, 12]]) t.curva([8, H - 3], [8 + dx * 0.3, H - 3 - alt * 0.6], [8 + dx, H - 3 - alt], (px, py, u) => { t.p(px, py, r[1]); t.p(px + 1, py, u > 0.6 ? r[2] : r[0]); if (u > 0.93) t.ret(px, py - 1, 2, 2, r[3]); });
  for (const [a, b] of [[3, 12], [11, 10], [6, 17], [12, 17]]) { t.ret(a, H - b, 2, 1, r[2]); t.p(a, H - b - 1, r[3]); }
  t.esfera(8, H - 3, 6, 2, [k.ped[0], k.ped[1], k.ped[2]]);
  return fim(k, { sombra: 'elipse' });
};
const FOLHA_RIO: Rampa = ['#1c5c34', '#3c943c', '#7cc848', '#c4ec78'].map(hex);
function folhaRio(t: Tela, cx: number, cy: number, rx: number, ry: number, corte: number, aba: boolean) {
  const r = FOLHA_RIO;
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, d = Math.hypot(nx, ny), a = Math.atan2(ny, nx);
    if (d > 1 || (Math.abs(a - corte) < 0.16 && d > 0.25)) continue;
    const nervo = Math.abs(((a * 8) / Math.PI) % 1) < 0.14 && d > 0.2;
    t.p(x, y, aba && d > 0.82 ? (ny > 0.25 ? hex('#a84858') : r[3]) : !aba && d > 0.8 ? (ny > 0 ? r[0] : r[3]) : nervo ? r[2] : nx + ny > 0.75 ? r[0] : r[1]);
  }
}
function florRio(t: Tela, cx: number, cy: number) {
  const f = ['#c85890', '#f8a8cc', '#ffffff'].map(hex);
  for (const [dx, dy, c] of [[-4, 0, 1], [4, 0, 1], [-3, -3, 1], [3, -3, 1], [0, -5, 2], [-2, 1, 0], [2, 1, 0]]) t.elipse(cx + dx * 0.7, cy + dy * 0.7, 2, 2, f[c]);
  t.ret(cx - 1, cy - 2, 2, 2, OURO[2]);
}
P['vitoria-regia'] = (x) => { const k = kit(x); folhaRio(k.t, 16, 17, 15, 12, x.spawn.x % 2 ? 2.2 : 0.7, true); if (x.spawn.flor) florRio(k.t, 22, 12); return fim(k, { sombra: 'nenhuma' }); };
P['vitorias-pequenas'] = (x) => {
  const k = kit(x), v = (x.spawn.x * 3 + x.spawn.y) % 3;
  if (v === 0) { folhaRio(k.t, 5, 5, 4.5, 3.5, 0.8, false); folhaRio(k.t, 11, 11, 4, 3, 2.4, false); } else if (v === 1) { folhaRio(k.t, 8, 8, 6.5, 5, 2, false); florRio(k.t, 10, 6); } else { folhaRio(k.t, 10, 5, 4, 3, 1, false); folhaRio(k.t, 4, 10, 3.5, 2.8, 2.6, false); folhaRio(k.t, 12, 12, 3, 2.4, 0.2, false); }
  return fim(k, { sombra: 'nenhuma' });
};
P['poco-lava'] = (x) => quatro(x, (k, f) => {
  const { t, W, H } = k, r = k.ped;
  t.esfera(W / 2, H / 2 + 1, 23, 14, [r[0], r[1], r[2]]); t.elipse(W / 2, H / 2 - 1, 23, 13, r[1]);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; t.esfera(W / 2 + Math.cos(a) * 20, H / 2 - 1 + Math.sin(a) * 11.5, 4, 3, [r[0], r[1], r[2]]); }
  lavaEm(t, (a, b) => Math.hypot((a - W / 2 + 0.5) / 17.5, (b - H / 2 + 1) / 9) < 1, W, H, f);
  for (let i = 0; i < W; i++) for (let j = 0; j < H; j++) { const d = Math.hypot((i - W / 2 + 0.5) / 17.5, (j - H / 2 + 1) / 9); if (d < 1 && d > 0.86 && j < H / 2) t.p(i, j, LAVA[0]); }
  t.esfera([14, 30, 22, 33][f], [15, 12, 19, 18][f], 2.5, 2, [LAVA[2], LAVA[3], LAVA[4]]);
}, { sombra: 'nenhuma', luzes: [[24, 16, 40]] });
P.fornalha = (x) => quatro(x, (k, f) => {
  const { t, W, H } = k;
  tijolo(k, 14, 6, 20, 30, k.ped); t.ret(12, 4, 24, 4, k.ped[1]); t.ret(12, 4, 24, 1, k.ped[2]); t.ret(18, 2, 12, 3, k.k);
  tijolo(k, 3, 26, W - 6, H - 28, k.ped); t.ret(1, 24, W - 2, 4, k.ped[1]); t.ret(1, 24, W - 2, 1, k.ped[2]); t.ret(1, 27, W - 2, 1, k.ped[0]);
  t.elipse(W / 2, H - 13, 13, 13, k.ped[0]); t.ret(11, H - 13, 26, 11, k.ped[0]);
  const boca = (a: number, b: number) => (b < H - 13 ? Math.hypot(a - W / 2 + 0.5, b - H + 13) < 11 : a >= 13 && a < 35 && b < H - 3);
  lavaEm(t, boca, W, H, f);
  chama(t, 19, H - 4, 4, 10, f, fogo(SOLENE.brasa)); chama(t, 29, H - 4, 4, 12, f + 2, fogo(SOLENE.brasa));
  for (let i = 14; i < 35; i += 5) t.ret(i, H - 8, 1, 6, k.met[0]); t.ret(12, H - 3, 24, 2, k.met[1]);
  t.ret(6, 32, 4, 4, OURO[1]); t.ret(38, 32, 4, 4, OURO[1]);
}, { sombra: 'caixa', luzes: [[24, 52, 44]] });
P.bigorna = (x) => {
  const k = kit(x), { t } = k;
  t.ret(4, 9, 8, 6, k.mad[1]); t.ret(4, 9, 2, 6, k.mad[2]); t.ret(4, 11, 8, 1, k.met[0]);
  t.ret(3, 2, 11, 3, k.met[1]); t.ret(1, 2, 3, 2, k.met[1]); t.ret(2, 2, 12, 1, k.met[2]); t.ret(6, 5, 5, 2, k.met[0]); t.ret(4, 7, 9, 2, k.met[1]); t.p(9, 1, LAVA[3]); t.p(10, 1, LAVA[4]);
  return fim(k, { sombra: 'elipse' });
};
P.fardo = (x) => {
  const k = kit(x), { t, H } = k, r = SOLENE.pampa.r;
  const f = (px: number, py: number) => { for (let j = 0; j < 11; j++) for (let i = 0; i < 15; i++) t.p(px + i, py + j, j === 0 ? r[3] : j > 8 || i > 12 ? r[0] : (i * 5 + j * 3) % 7 === 0 ? r[1] : (i + j * 2) % 5 === 0 ? r[3] : r[2]); for (const i of [4, 10]) t.ret(px + i, py, 1, 11, hex('#a83c2c')); };
  f(9, H - 22); f(1, H - 12); f(16, H - 12);
  return fim(k, { sombra: 'caixa' });
};
P['carro-de-boi'] = (x) => {
  const k = kit(x), { t, W, H } = k;
  t.ret(4, H - 15, W - 14, 3, k.mad[1]); t.ret(4, H - 15, W - 14, 1, k.mad[2]); t.linha(W - 12, H - 13, W - 2, H - 8, k.mad[1], 2);
  for (let i = 5; i < W - 12; i += 6) { t.ret(i, H - 25, 2, 11, k.mad[1]); t.p(i, H - 25, k.mad[2]); } t.ret(4, H - 22, W - 15, 1, k.mad[2]);
  for (let i = 7; i < W - 14; i++) for (let j = 0; j < 5 + ((i * 3) % 4); j++) t.p(i, H - 16 - j, SOLENE.pampa.r[(i + j * 2) % 5 === 0 ? 3 : (i * 3 + j) % 7 === 0 ? 1 : 2]);
  t.esfera(18, H - 9, 8, 8, k.mad); t.ret(17, H - 16, 2, 15, k.mad[0]); t.ret(11, H - 10, 15, 2, k.mad[0]); t.elipse(18, H - 9, 2, 2, k.met[1]);
  return fim(k, { sombra: 'elipse' });
};
P['nevoa-baixa'] = (x) => quatro(x, (k, f) => {
  const { t, W, H } = k, c = x.spawn.cor === 'ceu' ? [hex('#9cb8e4'), hex('#c4d8f4')] : [hex('#c8c0e0'), hex('#ece8f8')], v = x.spawn.x * 7 + x.spawn.y * 3;
  for (let y = 0; y < H; y++) for (let i = 0; i < W; i++) {
    const g = Math.sin((i + v + f) * 0.23 + y * 0.35) + Math.sin(y * 0.8 + v) * 0.6 + 1.1 - Math.pow(Math.abs(i - W / 2 + 0.5) / (W / 2), 3) * 2.6 - Math.pow(Math.abs(y - H / 2 + 0.5) / (H / 2), 2) * 2.2;
    if (g > 0.95 ? ((i + y) & 1) === 0 : g > 0.35 && (i & 1) === 0 && (y & 1) === 0) t.p(i, y, c[g > 1.5 ? 1 : 0]);
  }
}, { sombra: 'nenhuma' }, false);
/** lava inteira do tile; `margem` = lados sem lava (n s o l + cantos 1 2 3 4 = no ne so se), calculada pela zona */
P.lava = (x) => {
  const m = String(x.spawn.margem ?? ''), X0 = x.spawn.x * 16, Y0 = x.spawn.y * 16, h = (x.spawn.x * 13 + x.spawn.y * 29 + ((x.spawn.x * x.spawn.y) % 7)) % 11;
  const onda = (g: number) => Math.sin(g * 0.42) * 1.1 + Math.sin(g * 0.17 + 1) * 1.3;
  return quatro(x, (k, f) => {
    const { t } = k, fase = (f * Math.PI) / 2;
    for (let y = 0; y < 16; y++) for (let i = 0; i < 16; i++) {
      const gx = X0 + i, gy = Y0 + y;
      let d = 99;
      if (m.includes('n')) d = Math.min(d, y - 1 + onda(gx)); if (m.includes('s')) d = Math.min(d, 15 - y + onda(gx + 9));
      if (m.includes('o')) d = Math.min(d, i + onda(gy)); if (m.includes('l')) d = Math.min(d, 15 - i + onda(gy + 9));
      [['1', 0, 0], ['2', 15, 0], ['3', 0, 15], ['4', 15, 15]].forEach(([c, a, b]) => { if (m.includes(c as string)) d = Math.min(d, Math.hypot(i - (a as number), y - (b as number)) + 0.5); });
      const v = Math.sin(gx * 0.13 + Math.sin(gy * 0.11) * 2.2 + Math.sin(fase) * 0.35) + Math.sin(gy * 0.19 - gx * 0.05 + Math.cos(fase) * 0.4) * 0.9 + Math.sin((gx + gy) * 0.31) * 0.3;
      let cor = v > 1.45 ? LAVA[4] : v > 0.75 ? LAVA[3] : v > -0.9 ? LAVA[2] : hex('#c4441c');
      if (d < 1.2) cor = LAVA[0]; else if (d < 2.6) cor = LAVA[1]; else if (d < 4.6 && v < 0.9) cor = hex('#c4441c');
      t.p(i, y, cor);
    }
    if (m) return;
    if (h === 0 || h === 5) { // placa de crosta boiando
      const cx = 7 + (h ? 2 : 0), cy = 8 + (f === 1 || f === 2 ? 1 : 0);
      t.elipse(cx, cy + 1, 6, 3.6, LAVA[1]); t.elipse(cx, cy, 5.5, 3.2, LAVA[0]); t.elipse(cx - 1, cy - 1, 3.5, 1.6, hex('#5c3038')); t.linha(cx - 2, cy - 1, cx + 2, cy + 1, LAVA[2]);
    } else if (h === 2 || h === 7) { // bolha que cresce e estoura
      const r0 = [1, 2, 3, 0][(f + h) & 3]; if (r0) { t.elipse(8, 9, r0 + 0.5, r0, LAVA[3]); t.elipse(8, 9, r0 - 0.5, r0 - 0.7, LAVA[4]); } else for (const [a, b] of [[4, 7], [12, 8], [8, 4]]) t.p(a, b, LAVA[4]);
    }
  }, { sombra: 'nenhuma' }, false);
};
P.brasas = (x) => quatro(x, (k, f) => {
  const { t } = k, v = (x.spawn.x * 5 + x.spawn.y * 3) % 3, tr = [[[2, 4], [6, 7], [10, 6], [14, 11]], [[3, 13], [7, 9], [8, 5], [12, 2]], [[1, 9], [5, 10], [9, 8], [14, 4]]][v];
  for (let q = 0; q < 3; q++) { t.linha(tr[q][0], tr[q][1] + 1, tr[q + 1][0], tr[q + 1][1] + 1, LAVA[0]); t.linha(tr[q][0], tr[q][1], tr[q + 1][0], tr[q + 1][1], LAVA[2 + ((f + q) & 1)]); }
  t.linha(tr[1][0], tr[1][1], tr[1][0] - 2, tr[1][1] + 4, LAVA[1]); t.p(tr[2][0], tr[2][1], LAVA[4]);
  t.p([4, 5, 5, 4][f] + v, 9 - f * 2, LAVA[3]); t.p(12 - v, 12 - ((f + 2) & 3) * 2, LAVA[4]);
}, { sombra: 'nenhuma' }, false);
P.fumarola = (x) => quatro(x, (k, f) => {
  const { t, H } = k, r = [k.ped[0], k.ped[1], k.ped[2]];
  t.esfera(8, H - 5, 7, 4.5, r); t.elipse(8, H - 8, 3.5, 1.5, LAVA[1]); t.ret(6, H - 8, 4, 1, LAVA[3 + (f & 1)]);
  // vapor pontilhado subindo (parado na camada alta, vivo no rodapé)
  for (let j = 0; j < 19; j++) for (let i = -4; i <= 4; i++) { const m = 1.5 + j * 0.16, cx = 8 + Math.round(Math.sin(j * 0.55) * 1.6); if (Math.abs(i) < m && ((i + j) & 1) === 0) t.p(cx + i, H - 10 - j, hex(j > 11 ? '#a89cb8' : '#d8d0e4')); }
}, { sombra: 'elipse' }, false);
P['pedras-queda'] = (x) => {
  const k = kit(x), { t } = k, r = ['r', 'R', 'q', 'Q'].map(k.c);
  t.esfera(4, 11, 3.6, 3.4, r); t.esfera(11, 10, 4.2, 4.2, r); t.esfera(8, 13, 3, 2.2, r);
  k.t.contornar(k.k);
  for (const [a, b] of [[1, 8], [3, 7], [5, 8], [8, 6], [10, 5], [12, 5], [14, 7], [0, 14], [6, 15], [12, 15], [15, 12]]) t.p(a, b, k.c('E'));
  return { img: t.img, sombra: 'nenhuma' };
};
P.basalto = (x) => {
  const k = kit(x), { t, H } = k, r = ['#201c2c', '#3c3448', '#645870', '#8c8094'].map(hex);
  for (const [px, alt] of [[1, 24], [22, 28], [8, 40], [15, 33], [5, 14], [18, 18]]) {
    const y0 = H - 2 - alt;
    for (let j = 0; j < alt; j++) t.ret(px, y0 + j, 8, 1, r[1]);
    t.ret(px, y0, 2, alt, r[2]); t.ret(px + 6, y0, 2, alt, r[0]); t.ret(px + 1, y0, 6, 2, r[3]); t.ret(px, y0 + 1, 8, 2, r[2]);
    for (let j = 9; j < alt; j += 11) t.ret(px, y0 + j, 8, 1, r[0]);
  }
  t.linha(10, H - 26, 12, H - 18, LAVA[2]); t.linha(12, H - 18, 11, H - 10, LAVA[3]); t.linha(19, H - 14, 21, H - 6, LAVA[2]); t.p(12, H - 18, LAVA[4]);
  return fim(k, { sombra: 'caixa', luzes: [[16, H - 10, 22]] });
};
