/**
 * Compositor de zonas exteriores: transforma `mapaChars` + objetos em imagens da zona inteira
 * (4 quadros de chão, camada alta, máscara de luz noturna), nas cores do período `dia`.
 * Bordas (caminho/grama, areia, margem de água) são autotile orgânico calculado pelos vizinhos, com
 * ondulação fixa por posição; `#` vira paredão com topo, face e sombra. O bake recorta em chunks.
 */
import type { ZonaDef } from '../../../src/core/tipos';
import type { Arte, ArteTileset, LetraCor, TilesetExterior } from '../../../src/data/tilesets/tipos';
import { SOMBRA } from '../../../src/data/tilesets/tipos';
import { Img, VAZIO, hex, pix, ruido } from '../../pixel/tile';
import { distancias, macio, misturar, placa } from './relevo';
import './props';
import { ARVORES, type Cores } from './arvores';
import { pintarObjeto, type InfoObjeto } from './objetos';

export const T = 16;
export const QUADROS = 4;
export const PRETO = hex('#0b0a14');

type Classe = 'base' | 'alt' | 'caminho' | 'encontro' | 'piso' | 'lama' | 'gelo' | 'perigo' | 'agua' | 'parede';
const PRIORIDADE: Record<Classe, number> = { base: 0, alt: 1, caminho: 2, encontro: 3, piso: 4, lama: 5, gelo: 6, perigo: 7, agua: 8, parede: 9 };
const CLASSE_DO_CHAR: Record<string, Classe> = {
  '.': 'base', ',': 'base', '"': 'base', ':': 'caminho', ';': 'alt', '%': 'encontro', '+': 'piso',
  g: 'gelo', l: 'lama', x: 'perigo', '~': 'agua', d: 'agua', w: 'agua', '#': 'parede', ' ': 'parede', e: 'parede',
};
const COD = Object.fromEntries(Object.keys(PRIORIDADE).map((k, i) => [k, i + 1])) as Record<Classe, number>;
const MASSA = '# ew';
const AGUA = '~dw';
/** ondulação das bordas orgânicas (px para dentro), escrita à mão; indexada pela posição global */
const ONDA = [1, 1, 1, 2, 2, 2, 1, 1, 0, 0, 1, 1, 2, 2, 3, 2, 2, 1, 1, 1, 0, 0, 0, 1, 1, 2, 2, 2, 1, 1, 1, 0, 1, 1, 2, 3, 3, 2, 1, 1, 0, 0, 1];

export interface ZonaPintada {
  larg: number; alt: number; // em tiles
  /** chão completo em cada quadro de animação (quadros[0] = chão parado) */
  quadros: Img[];
  alto: Img;
  /** 1 por tile que muda entre os quadros */
  animado: Uint8Array;
  /** por pixel: 0 = sem luz, 1 = penumbra, 2 = luz (só vale à noite) */
  luz: Uint8Array;
  gramaAlta: [number, number][];
  dinamicos: { c: string; x: number; y: number }[];
  luzes: [number, number, number][];
  /** cores emissivas: dia → noite acesa */
  acesas: Map<number, number>;
}

/**
 * Tileset com pintor próprio (interiores): o bake só chama `pintarZona` e recorta o resultado.
 * Obrigatório devolver `larg`, `alt`, `quadros` (1 a 4 imagens do chão inteiro) e `alto`; o resto é opcional.
 */
export interface TilesetProprio {
  nome: string; periodos: boolean;
  pintarZona(zona: ZonaDef, catalogo: Record<string, InfoObjeto>): Pick<ZonaPintada, 'larg' | 'alt' | 'quadros' | 'alto'> & Partial<ZonaPintada>;
}
export function completarPintada(p: ReturnType<TilesetProprio['pintarZona']>): ZonaPintada {
  const quadros = Array.from({ length: QUADROS }, (_, i) => p.quadros[i % p.quadros.length]);
  let animado = p.animado;
  if (!animado) {
    // sem a marcação: compara os quadros tile a tile
    animado = new Uint8Array(p.larg * p.alt);
    if (p.quadros.length > 1) for (let ty = 0; ty < p.alt; ty++) for (let tx = 0; tx < p.larg; tx++) {
      let muda = false;
      for (let f = 1; f < QUADROS && !muda; f++) for (let j = 0; j < T && !muda; j++) for (let i = 0; i < T; i++) if (quadros[f].get(tx * T + i, ty * T + j) !== quadros[0].get(tx * T + i, ty * T + j)) { muda = true; break; }
      animado[ty * p.larg + tx] = muda ? 1 : 0;
    }
  }
  return { larg: p.larg, alt: p.alt, quadros, alto: p.alto, animado, luz: p.luz ?? new Uint8Array(p.larg * T * p.alt * T), gramaAlta: p.gramaAlta ?? [], dinamicos: p.dinamicos ?? [], luzes: p.luzes ?? [], acesas: p.acesas ?? new Map() };
}

export function coresDoTileset(ts: TilesetExterior): Cores {
  const tab = new Map<string, number>();
  for (const [k, v] of Object.entries(ts.paleta)) tab.set(k, hex(v));
  return (k: string) => {
    if (k.startsWith('#')) return hex(k);
    const v = tab.get(k);
    if (v === undefined) throw new Error(`letra de cor desconhecida: ${k}`);
    return v;
  };
}
export function tabelaSombra(ts: TilesetExterior): Map<number, number> {
  const c = coresDoTileset(ts), m = new Map<number, number>();
  for (const [de, para] of Object.entries(SOMBRA)) if (!m.has(c(de))) m.set(c(de), c(para as string));
  return m;
}
/** desenha uma arte do tileset; `base` = cor do '.' (sem base, '.' é transparente) */
export function arteImg(ts: TilesetExterior, a: Arte, base?: LetraCor): Img {
  const cores: Record<string, string> = { ...ts.paleta };
  if (base) cores['.'] = ts.paleta[base];
  if (a.length % 1 !== 0 || a.some((l) => l.length !== a[0].length)) throw new Error(`arte irregular em ${ts.nome}`);
  return pix(a, cores);
}
function transposta(i: Img): Img { const r = new Img(i.h, i.w); for (let y = 0; y < i.h; y++) for (let x = 0; x < i.w; x++) r.set(y, x, i.get(x, y)); return r; }
/** desloca (com volta) as linhas de `de` a `ate` em dx px: balanço da grama */
function balancar(i: Img, linhas: number[], dx: number): Img {
  const r = i.copia();
  for (const y of linhas) for (let x = 0; x < i.w; x++) r.set(x, y, i.get(x - dx, y));
  return r;
}

/** cores de florada por bioma (letras da paleta) e quanto da arte própria do tileset (cogumelo, cristal, pedrinha) entra no meio */
const FLORADA: Record<string, [LetraCor[], number]> = {
  costa: [['p', 'w', 'y', 'o'], 0], mata: [['w', 'X', 'y', 'p'], 0], serra: [['p', 'w', 'y'], 0], ferrugem: [['o', 'y', 'w'], 0.45], cerrado: [['w', 'p', 'X'], 0.25], pantanal: [['p', 'w', 'y'], 0],
  chapada: [['p', 'y', 'w'], 0.4], brejo: [['p', 'o', 'w'], 0.5], geada: [['w', 'X', 'p'], 0.35], planalto: [['p', 'w', 'X'], 0.2], pico: [['w', 'o'], 1],
};
/** janela gaussiana: peso dos tiles −2..2 para um pixel, em 32 posições dentro do tile */
function janela(sigma: number): Float32Array {
  const r = new Float32Array(32 * 5), fi = (z: number) => 1 / (1 + Math.exp(-1.702 * z));
  for (let u = 0; u < 32; u++) for (let d = -2; d <= 2; d++) { const p = u / 2 + 0.25; r[u * 5 + d + 2] = fi((T * (d + 1) - p) / sigma) - fi((T * d - p) / sigma); }
  return r;
}
const ESTREITA = janela(4.6), LARGA = janela(9.5);
export class Compositor {
  readonly W: number; readonly H: number;
  readonly c: Cores;
  private tex = new Map<string, Img[]>();
  private sombraTab: Map<number, number>;
  private solos: Classe[];
  private aberto: Uint8Array;
  private reservados = new Set<number>();
  private campos?: Uint8Array;
  /** classe de chão de cada pixel (COD), depois das bordas orgânicas; e pixels de topo de rocha */
  private classePx: Uint8Array;
  private topoPx: Uint8Array;
  /** zona aberta de natureza: caminhos curvos mesmo nos biomas de calçada reta */
  private get natural() { return this.zona.tipo === 'rota' || this.zona.tipo === 'floresta'; }
  constructor(readonly zona: ZonaDef, readonly ts: TilesetExterior, readonly catalogo: Record<string, InfoObjeto>) {
    this.H = zona.mapaChars.length; this.W = Math.max(...zona.mapaChars.map((l) => l.length));
    this.classePx = new Uint8Array(this.W * T * this.H * T); this.topoPx = new Uint8Array(this.W * T * this.H * T);
    this.c = coresDoTileset(ts);
    this.sombraTab = tabelaSombra(ts);
    const a = ts.arte, b = ts.base;
    const cheias: [string, Arte[], LetraCor][] = [
      ['base', a.chao, b.chao], ['caminho', a.caminho, b.caminho], ['alt', a.alt, b.alt], ['encontro', a.encontro, b.encontro],
      ['piso', a.piso, b.piso], ['gelo', a.gelo, b.gelo], ['lama', a.lama, b.lama], ['perigo', a.perigo, b.perigo],
      ['agua', a.agua, b.agua], ['cascata', a.cascata, b.agua], ['topo', a.paredeTopo, b.paredeTopo], ['face', a.paredeFace, 'R'],
    ];
    for (const [nome, artes, base] of cheias) this.tex.set(nome, artes.map((x) => arteImg(ts, x, base)));
    const sprites: (keyof ArteTileset)[] = ['funda', 'decor', 'gramaAlta', 'gramaPassagem', 'arbusto', 'flor'];
    for (const nome of sprites) this.tex.set(nome, (a[nome] as Arte[]).map((x) => arteImg(ts, x)));
    for (const nome of ['cercaPoste', 'cercaH', 'cercaV', 'cipo', 'pedregulho', 'rachada', 'trepadeira', 'salienciaV', 'salienciaE', 'ponte', 'canteiro', 'buraco', 'movel'] as (keyof ArteTileset)[])
      this.tex.set(nome, [arteImg(ts, a[nome] as Arte)]);
    this.solos = new Array(this.W * this.H);
    for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) this.solos[y * this.W + x] = this.calcSolo(x, y);
    for (const o of zona.objetos ?? []) { const p = (catalogo[o.o] as { porta?: [number, number] } | undefined)?.porta; if (p) { const i = (o.y - p[1]) * this.W + o.x + p[0]; if (i + this.W < this.solos.length && this.solos[i] !== 'parede') this.solos[i] = this.solos[i + this.W]; } }
    for (const o of zona.objetos ?? []) { const inf = catalogo[o.o]; if (inf) for (let j = -1; j < inf.h; j++) for (let i = -1; i <= inf.w; i++) this.reservados.add((o.y - j) * this.W + o.x + i); }
    for (const o of [...(zona.warps ?? []), ...(zona.itens ?? []), ...(zona.npcs ?? []), ...(zona.portoes ?? [])]) this.reservados.add(o.y * this.W + o.x);
    this.aberto = new Uint8Array(this.W * this.H);
    for (let y = 0; y < this.H; y++) for (let x = 0; x < this.W; x++) {
      let so = true;
      for (let j = -2; j <= 2 && so; j++) for (let i = -2; i <= 2; i++) { const k = this.solo(x + i, y + j); if (k !== 'agua' && k !== 'parede') { so = false; break; } }
      this.aberto[y * this.W + x] = so ? 1 : 0;
    }
  }
  img(nome: string, i = 0): Img { const l = this.tex.get(nome)!; return l[((i % l.length) + l.length) % l.length]; }
  ch(x: number, y: number): string {
    const yy = Math.max(0, Math.min(this.H - 1, y)), l = this.zona.mapaChars[yy];
    return l[Math.max(0, Math.min(this.W - 1, x))] ?? ' ';
  }
  private sobreAgua(x: number, y: number) { return AGUA.includes(this.ch(x - 1, y)) || AGUA.includes(this.ch(x + 1, y)) || AGUA.includes(this.ch(x, y - 1)) || AGUA.includes(this.ch(x, y + 1)); }
  private calcSolo(x: number, y: number): Classe {
    const c = this.ch(x, y), direto = CLASSE_DO_CHAR[c];
    if (direto) return direto;
    if (c === '=' && this.sobreAgua(x, y)) return 'agua';
    // objeto de 1 tile: herda o chão mais comum em volta
    const conta: Partial<Record<Classe, number>> = {};
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      if (!i && !j) continue;
      const k = CLASSE_DO_CHAR[this.ch(x + i, y + j)];
      if (k && PRIORIDADE[k] <= PRIORIDADE.piso) conta[k] = (conta[k] ?? 0) + (i && j ? 1 : 2);
    }
    let melhor: Classe = 'base', n = 0;
    for (const k of ['base', 'alt', 'caminho', 'encontro', 'piso'] as Classe[]) if ((conta[k] ?? 0) > n) { n = conta[k]!; melhor = k; }
    return melhor;
  }
  solo(x: number, y: number): Classe { return this.solos[Math.max(0, Math.min(this.H - 1, y)) * this.W + Math.max(0, Math.min(this.W - 1, x))]; }

  /** cor da textura de uma classe num pixel global */
  private texel(k: Classe, gx: number, gy: number, f: number): number {
    const tx = gx >> 4, ty = gy >> 4;
    let px = gx & 15, py = gy & 15;
    if (k === 'agua') {
      if ((tx + ty) & 1) { px = (px + 5) & 15; py = (py + 8) & 15; }
      const cor = this.img('agua', f).get(px, py);
      // mar aberto: as cristas claras viram ondas escuras, longe da margem
      if (this.aberto[Math.min(this.H - 1, ty) * this.W + Math.min(this.W - 1, tx)]) return cor === this.c('e') ? this.c('a') : cor === this.c('E') ? this.c('e') : cor;
      return cor;
    }
    if (k === 'perigo') { if ((tx + ty) & 1) { px = (px + 7) & 15; py = (py + 6) & 15; } return this.img('perigo', f + (tx & 1) * 2).get(px, py); }
    if (k === 'parede') return this.img('topo', ruido(tx, ty, 3)).get(px, py);
    const h = ruido(tx, ty, 1);
    let v = h % 97;
    if (k === 'base') {
      // manchas de capim mais denso (variantes 2 e 4) em escala de ~3 tiles, para não repetir
      const denso = ruido((tx + (ty >> 1)) >> 2, ty >> 1, 9) % 3 === 0;
      const lista = this.tex.get('base')!;
      v = lista.length >= 5 ? (denso ? [2, 4, 2, 0][h % 4] : [0, 1, 3, 3, 1, 0, 2][h % 7]) : h % lista.length;
    }
    if ((h >> 8) & 1 && k !== 'piso') px = 15 - px;
    return this.img(k, v).get(px, py);
  }

  private borda(k: Classe): { onda: number; aro: LetraCor | null } {
    switch (k) {
      // calçada de filete reto só em cidade e interior; na estrada até a pedra tem beira irregular
      case 'caminho': return { onda: this.ts.bordaCaminho === 'reta' && !this.natural ? 0 : 1, aro: 't' };
      case 'alt': return { onda: 1, aro: 's' };
      case 'piso': return { onda: 0, aro: 'r' };
      case 'lama': case 'perigo': return { onda: 1, aro: 'k' };
      case 'gelo': return { onda: 1, aro: 'e' };
      default: return { onda: 1, aro: null };
    }
  }

  /**
   * Classe de cada pixel do chão. As manchas de tile viram formas curvas: cada pixel fica com a classe que pesa mais numa
   * janela gaussiana em volta dele (larga nos lagos, praias e clareiras; estreita nas trilhas e nos canais), lida numa
   * posição levemente deslocada por ruído, para a beira serpentear. Paredão, piso construído e calçada reta seguem exatos;
   * perto de ponte, porta, saída e borda do mapa o deslocamento some, para tudo encaixar. A colisão continua a do tile.
   */
  private mapearSolos() {
    const { W, H } = this, LP = W * T, cl = this.classePx, N = W * H;
    const pr = new Uint8Array(N), duro = new Uint8Array(N), fino = new Float32Array(N), amp = new Float32Array(N), reta = !this.borda('caminho').onda;
    const at = (x: number, y: number) => Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x));
    for (let i = 0; i < N; i++) { const k = this.solos[i]; pr[i] = PRIORIDADE[k]; duro[i] = k === 'parede' || k === 'piso' || (k === 'caminho' && reta) ? 1 : 0; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, p = pr[i];
      let grosso = false;
      for (let b = -2; b <= 0 && !grosso; b++) for (let a = -2; a <= 0 && !grosso; a++) {
        let cheio = true;
        for (let v = 0; v < 3 && cheio; v++) for (let u = 0; u < 3; u++) { const t = at(x + a + u, y + b + v); if (pr[t] !== p && !duro[t]) { cheio = false; break; } }
        grosso = cheio;
      }
      fino[i] = grosso ? 0 : 1;
      const mole = (q: number) => q === PRIORIDADE.agua || q === PRIORIDADE.encontro || q === PRIORIDADE.lama || q === PRIORIDADE.gelo || q === PRIORIDADE.perigo;
      let a = 6.4;
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (mole(pr[at(x + u, y + v)])) a = 3.2;
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) a = 0;
      for (let v = -1; v <= 1 && a; v++) for (let u = -1; u <= 1; u++) if ('=wde'.includes(this.ch(x + u, y + v))) { a = 0; break; }
      amp[i] = a;
    }
    for (const w of this.zona.warps ?? []) for (let v = 0; v <= 1; v++) amp[at(w.x, w.y + v)] = 0;
    /** lê um valor por tile com transição suave entre os centros */
    const suave = (m: Float32Array, gx: number, gy: number) => {
      const u = (gx + 0.5) / T - 0.5, v = (gy + 0.5) / T - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
      return (m[at(i, j)] * (1 - a) + m[at(i + 1, j)] * a) * (1 - b) + (m[at(i, j + 1)] * (1 - a) + m[at(i + 1, j + 1)] * a) * b;
    };
    const soma = new Float32Array(10);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const t0 = y * W + x, cod = pr[t0] + 1, corte = this.recorte(x, y);
      let so = duro[t0] === 1 && !corte;
      if (!so && !corte) { so = true; for (let v = -2; v <= 2 && so; v++) for (let u = -2; u <= 2; u++) { const t = at(x + u, y + v); if (pr[t] !== pr[t0] && !duro[t]) { so = false; break; } } }
      for (let py = 0; py < T; py++) for (let px = 0; px < T; px++) {
        const gx = x * T + px, gy = y * T + py;
        if (so || (corte && !corte(px, py))) { cl[gy * LP + gx] = cod; continue; }
        const a = suave(amp, gx, gy), f = Math.min(1, suave(fino, gx, gy) * 1.7), miudo = Math.min(1, a / 2) * 2.6;
        const sx = gx + 0.5 + a * (macio(gx, gy, 29, 61) - 0.5) * 2.5 + (macio(gx, gy, 5, 63) - 0.5) * miudo;
        const sy = gy + 0.5 + a * (macio(gx, gy, 29, 62) - 0.5) * 2.5 + (macio(gx, gy, 5, 64) - 0.5) * miudo;
        const tx = Math.floor(sx / T), ty = Math.floor(sy / T), ux = Math.min(31, Math.floor((sx - tx * T) * 2)) * 5, uy = Math.min(31, Math.floor((sy - ty * T) * 2)) * 5;
        soma.fill(0); let tot = 0;
        for (let v = 0; v < 5; v++) for (let u = 0; u < 5; u++) {
          const t = at(tx + u - 2, ty + v - 2); if (duro[t]) continue;
          const w = ESTREITA[ux + u] * ESTREITA[uy + v] * f + LARGA[ux + u] * LARGA[uy + v] * (1 - f);
          soma[pr[t]] += w; tot += w;
        }
        let p = pr[t0];
        if (tot > 0) { let ac = 0; for (p = 9; p > 0; p--) { ac += soma[p]; if (ac >= tot * 0.5) break; } }
        cl[gy * LP + gx] = p + 1;
      }
    }
  }
  /** vizinho de paredão: 0 = rocha, 1 = chão natural (a beira serpenteia), 2 = obra, ponte ou poço (beira exata) */
  private beira(x: number, y: number): 0 | 1 | 2 { const c = this.ch(x, y); return MASSA.includes(c) ? 0 : 'x=+'.includes(c) ? 2 : 1; }
  /**
   * Recorte de um tile de paredão: quais pixels ficam de fora da rocha e viram o chão vizinho. A beira entra até ~6 px,
   * serpenteando por ruído, e os cantos livres são redondos. A colisão continua a do tile inteiro.
   */
  private recorte(x: number, y: number): ((px: number, py: number) => boolean) | null {
    if (this.ch(x, y) !== '#') return null;
    const N = this.beira(x, y - 1), S = this.beira(x, y + 1), O = this.beira(x - 1, y), L = this.beira(x + 1, y);
    const quinas = ([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).filter(([i, j]) => this.beira(x + i, y + j) === 1 && !this.beira(x + i, y) && !this.beira(x, y + j));
    if (N !== 1 && S !== 1 && O !== 1 && L !== 1 && !quinas.length) return null;
    const fina = (N && S) || (O && L) ? 0.6 : 1;
    return (px, py) => {
      const gx = x * T + px, gy = y * T + py, dn = N === 1 ? py + 0.5 : 99, ds = S === 1 ? (T - 0.5 - py) * 2.2 : 99, dv = Math.min(dn, ds), dh = Math.min(O === 1 ? px + 0.5 : 99, L === 1 ? T - 0.5 - px : 99);
      const r = dn < ds ? 9 : 11;
      let d = dv < r && dh < r ? r - Math.hypot(r - dv, r - dh) : Math.min(dv, dh);
      for (const [i, j] of quinas) d = Math.min(d, Math.hypot(i < 0 ? px + 0.5 : T - 0.5 - px, j < 0 ? py + 0.5 : (T - 0.5 - py) * 2.2));
      return d < (macio(gx, gy, 19, 91) * 5.4 + macio(gx, gy, 6, 92) * 2 - 1) * fina;
    };
  }
  /** pinta o chão inteiro a partir das classes de pixel: textura, aro, capim caindo na trilha, barranco e espuma */
  private pintarSolos(q: Img[]) {
    const { W, H, c } = this, LP = W * T, AP = H * T, cl = this.classePx;
    const classes = Object.keys(PRIORIDADE) as Classe[], k = (x: number, y: number) => cl[Math.max(0, Math.min(AP - 1, y)) * LP + Math.max(0, Math.min(LP - 1, x))];
    const molha = (x: number, y: number) => { const v = k(x, y); return v === COD.agua || v === COD.parede; };
    for (let gy = 0; gy < AP; gy++) for (let gx = 0; gx < LP; gx++) {
      const v = cl[gy * LP + gx]; if (v === COD.parede || !v) continue;
      const nome = classes[v - 1], i = gy * LP + gx;
      if (v === COD.agua) {
        let acima = 0; while (acima < 4 && molha(gx, gy - 1 - acima)) acima++;
        const dos = !molha(gx - 1, gy) || !molha(gx + 1, gy), embaixo = !molha(gx, gy + 1), quase = !molha(gx - 2, gy) || !molha(gx + 2, gy) || !molha(gx, gy + 2);
        const areia = k(gx, gy - 1 - acima) === COD.alt;
        const pedra = k(gx, gy - 1) === COD.parede ? 2 : k(gx, gy - 2) === COD.parede || k(gx - 1, gy) === COD.parede || k(gx + 1, gy) === COD.parede || k(gx, gy + 1) === COD.parede ? 1 : 0;
        for (let f = 0; f < QUADROS; f++) {
          const onda = (gx + gy * 3 + f * 2) % 8;
          if (pedra && acima && onda < (pedra === 2 ? 5 : 3)) { q[f].d[i] = c(pedra === 2 ? 'E' : 'e'); continue; }
          q[f].d[i] = acima === 0 ? (areia ? c('s') : c('t')) : acima === 1 ? (areia ? c('t') : c('m')) : acima === 2 ? c('a') : acima === 3 ? (onda < 5 ? c('e') : c('A'))
            : embaixo ? (onda < 6 ? c('E') : c('e')) : dos ? (onda < 5 ? c('E') : c('e')) : quase && onda < 3 ? c('e') : this.texel('agua', gx, gy, f);
        }
        continue;
      }
      const n = k(gx, gy - 1), s = k(gx, gy + 1), o = k(gx - 1, gy), l = k(gx + 1, gy);
      if (v === COD.base) {
        const beira = [n, s, o, l].some((z) => z > COD.base && z !== COD.parede && z !== COD.agua && z !== COD.piso);
        const cor = beira && (gx * 3 + gy) % 4 < 2 ? c('g') : this.texel('base', gx, gy, 0);
        for (const f of q) f.d[i] = cor;
        continue;
      }
      const bd = this.borda(nome), menor = (z: number) => z < v;
      // capim (ou neve) pendurado na beira de cima da trilha e da areia
      if (bd.onda && (v === COD.caminho || v === COD.alt)) {
        const alto = n === COD.base ? 1 : k(gx, gy - 2) === COD.base ? 2 : 0, h = ruido(gx, gy >> 3, 65) % 5;
        if (alto && (alto === 1 ? h < 3 : h < 1)) { for (const f of q) f.d[i] = c('g'); continue; }
      }
      const aro = bd.aro && (menor(n) || menor(s) || menor(o) || menor(l));
      if (v === COD.perigo) for (let f = 0; f < QUADROS; f++) q[f].d[i] = aro ? c(bd.aro!) : this.texel('perigo', gx, gy, f);
      else { const cor = aro ? c(bd.aro!) : this.texel(nome, gx, gy, 0); for (const f of q) f.d[i] = cor; }
    }
  }

  /** grama alta, ou árvore/moita cercada por ela: o capinzal segue por baixo do tronco */
  private capim(x: number, y: number): boolean {
    const c = this.ch(x, y); if (c === '"') return true; if (!'Ttb'.includes(c)) return false;
    let n = 0; for (const [i, j] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) if (this.ch(x + i, y + j) === '"') n++;
    return n >= 3;
  }
  /** grama alta emendada: por dentro da mancha some o contorno de baixo e o vão de cima; nas pontas ela afina */
  private moita(x: number, y: number, h: number): Img {
    const base = this.img('gramaAlta', h), c = this.c, tem = (i: number, j: number) => this.capim(x + i, y + j);
    const cima = tem(0, -1), baixo = tem(0, 1), esq = tem(-1, 0), dir = tem(1, 0), g = new Img(T, T), passo = (y * 5) & 15;
    const k = c('k'), f = c('f'), F = c('F');
    // duas fileiras de tufos desencontradas: o vão de uma é coberto pela outra e a mancha lê como um só capinzal
    const outra = this.img('gramaAlta', h >> 3), atras = (i: number, j: number) => { const v = outra.get((i + passo + 7) & 15, (j + 8) & 15); return v === VAZIO || v === k ? ((i * 7 + j * 5 + y) % 6 === 0 ? F : f) : v; };
    for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
      let cor = base.get((i + passo) & 15, j);
      if (cima && cor === VAZIO) cor = atras(i, j);
      if (baixo && (cor === k || j >= 13)) cor = atras(i, j);
      const ponta = Math.min(esq ? 99 : i, dir ? 99 : 15 - i);
      if (ponta < 3 && j < 7 - ponta * 2 && !(cima && ponta > 1)) cor = VAZIO;
      if (ponta === 0 && (j < 6 || (!baixo && j > 13))) cor = VAZIO;
      else if (ponta === 0 && cor !== VAZIO) cor = k;
      g.set(i, j, cor);
    }
    return g;
  }
  /**
   * Um tile de florada: até quatro pés de flor da MESMA cor, com folhagem embaixo. A cor vem de um ruído bem largo, então
   * cada mancha do mapa floresce de um jeito só. `vento`: as flores balançam nos quadros 2 e 3.
   */
  private florir(q: Img[], x: number, y: number, pes: number, vento = false, campo = false) {
    const c = this.c, [cores, propria] = FLORADA[this.ts.nome] ?? [['w', 'y'], 0.5], h = ruido(x, y, 35), ox = x * T, oy = y * T;
    if ((h % 100) / 100 < propria * (campo ? 0.4 : 1)) {
      const jx = campo ? ((h >>> 9) % 9) - 4 : 0, jy = campo ? ((h >>> 13) % 9) - 4 : 0;
      for (const f of q) f.colar(this.img('decor', h >>> 7), ox + jx, oy + jy, { espelhar: ((h >>> 5) & 1) === 1 }); return;
    }
    const l = cores[Math.floor(macio(ox, oy, 150, 77) * 3.4 * cores.length) % cores.length], meio = c(l), escura = misturar(meio, c('k'), 0.32), clara = misturar(meio, hex('#ffffff'), 0.5), miolo = l === 'y' ? c('o') : c('y');
    const folha = [c('F'), c('v'), c('f')];
    [[4, 4], [11, 5], [5, 11], [12, 12]].forEach(([bx, by], n) => {
      const u = ruido(x * 4 + n, y, 36); if (n >= pes && u % 3) return; if (pes < 4 && u % 4 >= pes) return;
      const fx = ox + bx + (u % 5) - 2, fy = oy + by + ((u >>> 4) % 5) - 3, grande = (u >>> 8) % 5 < 3;
      q.forEach((f, i) => {
        const v = vento && i >> 1 && (u >>> 9) & 1 ? 1 : 0, p = (a: number, b: number, cor: number) => { if (a >= 0 && b >= 0 && a < f.w && b < f.h) f.set(a, b, cor); };
        p(fx - 2, fy + 3, folha[0]); p(fx - 1, fy + 3, folha[1]); p(fx, fy + 3, folha[0]); p(fx + 1, fy + 3, folha[1]); p(fx + 2, fy + 3, folha[2]); p(fx - 1, fy + 2, folha[2]); p(fx, fy + 2, folha[0]); p(fx + 2, fy + 2, folha[1]);
        if (grande) { p(fx + v, fy - 1, clara); p(fx - 1 + v, fy, meio); p(fx + 1 + v, fy, meio); p(fx + v, fy + 1, escura); p(fx + v, fy, miolo); }
        else { p(fx + v, fy, clara); p(fx + 1 + v, fy, meio); p(fx + v, fy + 1, meio); p(fx + 1 + v, fy + 1, escura); }
      });
    });
  }
  /** o tile é de um campo de flores grande (28 tiles ou mais) e não de um canteiro pequeno? */
  private campoDeFlor(x: number, y: number) {
    if (!this.campos) {
      const g = (this.campos = new Uint8Array(this.W * this.H)), visto = new Uint8Array(g.length);
      for (let i = 0; i < g.length; i++) {
        if (visto[i] || this.ch(i % this.W, (i / this.W) | 0) !== ',') continue;
        const f = [i]; visto[i] = 1;
        for (let k = 0; k < f.length; k++) { const a = f[k] % this.W, b = (f[k] / this.W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = a + dx, q = b + dy, n = q * this.W + p; if (p < 0 || q < 0 || p >= this.W || q >= this.H || visto[n] || this.ch(p, q) !== ',') continue; visto[n] = 1; f.push(n); } }
        if (f.length >= 28) for (const n of f) g[n] = 1;
      }
    }
    return this.campos[y * this.W + x] === 1;
  }
  /** miudezas sem colisão no chão liso, em manchas (nunca em cima de objeto, porta, pessoa ou item: ver `reservados`) */
  private detalhar(q: Img[], x: number, y: number) {
    const c = this.c, h = ruido(x, y, 31), ox = x * T, oy = y * T;
    const pinta = (linhas: string[], dx: number, dy: number) => linhas.forEach((l, j) => [...l].forEach((ch, i) => { if (ch !== '.') for (const f of q) f.set(ox + dx + i, oy + dy + j, c(ch as LetraCor)); }));
    if (this.ch(x, y) === '~') {
      // aguapés e pedras de beira-d'água, só nos biomas de água doce e perto da margem
      if (!['mata', 'pantanal', 'brejo', 'cerrado', 'serra'].includes(this.ts.nome) || h % 9) return;
      const beira = [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([i, j]) => this.solo(x + i, y + j) !== 'agua'); if (!beira) return;
      pinta(['..kkk..', '.kfFfk.', 'kfFvFfk', 'kfFFk..', '.kffFk.', '..kkk..'], 3 + ((h >>> 5) % 5), 5 + ((h >>> 8) % 4));
      if ((h >>> 11) % 3 === 0) pinta(['.y.', 'ywy', '.y.'], 8, 4);
      return;
    }
    if (this.reservados.has(y * this.W + x)) return;
    const px = 2 + ((h >>> 4) % 8), py = 3 + ((h >>> 7) % 8), meio = this.classePx[(oy + py + 1) * this.W * T + ox + px + 2];
    if (this.ch(x, y) === ':') {
      // trilha batida: seixos, marcas de passo e um tufo teimoso no meio
      if (!this.borda('caminho').onda || meio !== COD.caminho) return;
      if (h % 7 === 0) pinta(['.q..', 'qQr.', '.r..'], px, py); else if (h % 7 === 1) pinta(['tt...', '..U.t'], px, py); else if (h % 23 === 5) pinta(['l..l', 'gLgl', '.gg.'], px, py);
      return;
    }
    if (this.ch(x, y) === ';') {
      if (meio !== COD.alt) return;
      if (h % 5 === 0) pinta(['..sss...', 'ss...ss.', '......ss'], (h >>> 4) % 7, py); // ondulação do vento
      else if (this.ts.nome === 'costa') { if (h % 19 === 1) pinta(['..o..', 'ooXoo', '.oXo.', '.o.o.'], px, py); else if (h % 19 === 2) pinta(['.ZZ.', 'ZpZp', '.ss.'], px, py); else if (h % 19 === 3) pinta(['mm..', '.mtm', '...m'], px, py); }
      else if (h % 17 === 1) pinta(['.qq.', 'qQqr', '.rr.'], px, py);
      return;
    }
    if (this.solo(x, y) !== 'base') return;
    const neve = this.ts.nome === 'geada' || this.ts.nome === 'pico', dx = (h >>> 4) % 8, dy = (h >>> 7) % 9, tipo = (h >>> 11) % 12;
    // canteiros naturais: manchas pequenas e cheias de flor; fora delas o campo fica limpo
    const flor = macio(ox + 8, oy + 8, 58, 33), limiar = neve ? 0.86 : 0.77;
    if (flor > limiar) {
      this.florir(q, x, y, flor > limiar + 0.06 ? 4 : 2);
    } else if (flor > limiar - 0.1) { if (h % 3 === 0) pinta(['L..l..', 'l.Ll.L', 'gLlgLl', '.GgGg.'], dx, dy); }
    // pé de paredão: pedrinhas caídas e capim encostado
    if ('#e'.includes(this.ch(x, y - 1)) && h % 3 === 0) { pinta(tipo < 6 ? ['.qq..', 'qQqr.', 'rqrr.'] : ['l..L.l', 'gL.lgl', '.GgGg.'], dx, 2 + (h >>> 7) % 3); return; }
    if (h % 13 === 0) pinta(tipo < 5 ? ['.qq..', 'qQqr.', 'rqrr.', '.GGG.'] : tipo < 8 && !neve ? ['..t.', 'tTt.', '.G..'] : ['..l.L.', 'l.LgLl', '.GgG..'], dx, dy);
  }
  /** uns pixels para o lado e para cima: a mata deixa de parecer plantada em grade (a colisão continua no tile) */
  private balanco(x: number, y: number): [number, number] {
    if (this.ch(x, y) !== 'T' && this.ch(x, y) !== 'b') return [0, 0];
    const h = ruido(x, y, 7); return [(h % 7) - 3, -((h >>> 4) % 4)];
  }
  /** moita com tom próprio; uma em cada cinco está florida */
  private arbusto(x: number, y: number): Img {
    const h = ruido(x, y, 8), base = this.img('arbusto', h), tom = h % 5, c = this.c, r = base.copia();
    const [f, F, v, V] = ['f', 'F', 'v', 'V'].map(c), k = c('k');
    const troca = tom === 1 ? new Map([[f, misturar(f, k, 0.2)], [F, misturar(F, f, 0.45)], [v, misturar(v, F, 0.5)], [V, misturar(V, v, 0.6)]]) : tom === 2 ? new Map([[f, misturar(f, F, 0.4)], [F, misturar(F, v, 0.35)], [v, misturar(v, V, 0.35)]]) : null;
    if (troca) for (let i = 0; i < r.d.length; i++) { const n = troca.get(r.d[i]); if (n !== undefined) r.d[i] = n; }
    if (tom === 3 && this.ts.periodos) { const cor = c((['w', 'y', 'p', 'o'] as LetraCor[])[(h >>> 5) % 4]); for (const [i, j] of [[4, 5], [9, 3], [11, 8], [6, 9], [8, 6]]) if (r.get(i, j) !== VAZIO && r.get(i, j) !== k) { r.set(i, j, cor); if ((h >> (i & 7)) & 1) r.set(i + 1, j, cor); } }
    return r;
  }
  /** folhagem: três tons por árvore e copas mais escuras no miolo da mata */
  private coresDaCopa(x: number, y: number): Cores {
    const c = this.c, livre = (i: number, j: number) => !'Tt# '.includes(this.ch(x + i, y + j));
    let fundo = true; for (let j = -2; j <= 2 && fundo; j++) for (let i = -2; i <= 2; i++) if (livre(i, j)) { fundo = false; break; }
    const tom = fundo ? 3 : ruido(x, y, 51) % 5; // 0 e 1 = normal, 2 = clara, 3 = funda, 4 = escura
    if (tom < 2) return c;
    const [f, F, v, V] = ['f', 'F', 'v', 'V'].map(c), k = c('k');
    const r: Record<string, number> = tom === 2 ? { f: misturar(f, F, 0.4), F: misturar(F, v, 0.35), v: misturar(v, V, 0.3), V }
      : tom === 4 ? { f: misturar(f, k, 0.15), F: misturar(F, f, 0.3), v: misturar(v, F, 0.35), V: misturar(V, v, 0.45) }
      : { f: misturar(f, k, 0.35), F: misturar(F, f, 0.55), v: misturar(v, F, 0.6), V: misturar(V, F, 0.7) };
    return (l) => r[l] ?? c(l);
  }
  /** manchas de sol e sombra, trilha batida, areia molhada, água rasa e rocha em placas */
  private tonalizar(q: Img[]) {
    const c = this.c, LP = this.W * T, AP = this.H * T, cl = this.classePx, b = this.ts.base, ceuAberto = this.ts.periodos;
    const par: Record<string, [string, string]> = { G: ['g', 'l'], S: ['s', 'Z'], T: ['t', 'U'], R: ['r', 'q'] };
    const tons = (l: LetraCor, e: number, cl2: number): [number, number, number] => { const [x, y] = par[l] ?? ['k', 'w']; return [c(l), misturar(c(l), c(x), e), misturar(c(l), c(y), cl2)]; };
    const [chao, chaoS, chaoL] = tons(b.chao, 0.3, 0.32), [areia, areiaS, areiaL] = tons(b.alt, 0.34, 0.5), [trilha, trilhaS, trilhaL] = tons(b.caminho, 0.34, 0.4);
    const molhada = misturar(areia, c('t'), 0.34), agua = c('A'), onda = c('a'), raso = misturar(agua, c('e'), 0.42), raso2 = misturar(agua, c('e'), 0.2), ondaR = misturar(onda, c('e'), 0.45);
    const l = c('l'), g = c('g'), leito = misturar(agua, onda, 0.3);
    for (const [de, para] of [[chaoS, misturar(g, c('k'), 0.12)], [chaoL, misturar(g, chao, 0.25)], [areiaS, c('s')], [areiaL, c('s')], [molhada, misturar(molhada, c('k'), 0.25)], [trilhaS, c('t')], [trilhaL, c('t')], [raso, agua], [raso2, onda]] as const) if (!this.sombraTab.has(de)) this.sombraTab.set(de, para);
    const temAgua = cl.includes(COD.agua), temMassa = this.topoPx.includes(1);
    const dTerra = temAgua ? distancias(LP, AP, (i) => cl[i] === COD.base || cl[i] === COD.alt || cl[i] === COD.caminho) : null;
    const dAgua = temAgua ? distancias(LP, AP, (i) => cl[i] === COD.agua) : null;
    const dTrilha = distancias(LP, AP, (i) => cl[i] !== COD.caminho);
    const dLivre = temMassa ? distancias(LP, AP, (i) => cl[i] !== COD.parede) : null, dFace = temMassa ? distancias(LP, AP, (i) => cl[i] === COD.parede && !this.topoPx[i]) : null;
    const pe = distancias(LP, AP, (i) => { const x = (i % LP) >> 4, y = ((i / LP) | 0) >> 4; return 'T'.includes(this.ch(x, y)); });
    const reta = this.borda('caminho').onda === 0;
    // rocha: tons por placa; no miolo dos maciços ela vai escurecendo (o que é andável salta aos olhos)
    const negra = b.paredeTopo === 'k', R = negra ? c('k') : c('R'), rE = negra ? hex('#0b0a14') : misturar(c('R'), c('r'), 0.22), rC = negra ? misturar(c('k'), c('r'), 0.5) : misturar(c('R'), c('q'), 0.26);
    const fenda = negra ? hex('#0b0a14') : c('r'), fio = negra ? misturar(c('k'), c('R'), 0.4) : misturar(c('R'), c('q'), 0.7), breu = misturar(c('r'), c('k'), 0.55);
    const degraus = [0, 0.16, 0.32, 0.48, 0.6], memo = new Map<number, number>();
    const fundo = (cor: number, n: number) => { if (!n) return cor; const k = cor * 8 + n; let r = memo.get(k); if (r === undefined) memo.set(k, (r = misturar(cor, breu, degraus[n]))); return r; };
    const verde = { chapada: null, ferrugem: null, pico: null, geada: null, caverna: null, submerso: null }[this.ts.nome] === undefined ? [c('F'), c('v'), c('f')] : null;
    for (let gy = 0; gy < AP; gy++) for (let gx = 0; gx < LP; gx++) {
      const i = gy * LP + gx, k = cl[i];
      if (k === COD.base) {
        const cor = q[0].d[i]; if (cor !== chao && cor !== l && cor !== g) continue;
        const n = macio(gx, gy, 52, 11) * 0.62 + macio(gx, gy, 19, 12) * 0.38 - (ceuAberto && pe[i] < 26 ? (1 - pe[i] / 26) * 0.2 : 0);
        const tom = n > 0.6 ? chaoL : n < 0.38 ? chaoS : chao;
        const calmo = macio(gx, gy, 40, 13) > 0.4;
        const nova = cor === chao ? tom : calmo ? tom : cor === l && n < 0.38 ? chao : cor === g && n > 0.6 ? chao : cor;
        if (nova !== cor) for (const f of q) f.d[i] = nova;
      } else if (k === COD.alt) {
        const cor = q[0].d[i]; if (cor !== areia) continue;
        const da = dAgua ? dAgua[i] : 250, borda = 7 + macio(gx, gy, 13, 21) * 7;
        const n = macio(gx, gy * 1.7, 40, 22), nova = da < borda ? molhada : n > 0.64 ? areiaL : n < 0.32 ? areiaS : cor;
        if (nova !== cor) for (const f of q) f.d[i] = nova;
      } else if (k === COD.caminho) {
        const cor = q[0].d[i]; if (cor !== trilha) continue;
        const d = dTrilha[i], n = macio(gx, gy, 15, 23), nova = reta ? (macio(gx, gy, 30, 24) > 0.66 ? trilhaL : macio(gx, gy, 30, 24) < 0.3 ? trilhaS : cor) : d < 2 + n * 2.4 ? trilhaS : d > 4 && n > 0.45 ? trilhaL : cor;
        if (nova !== cor) for (const f of q) f.d[i] = nova;
      } else if (k === COD.agua && dTerra) {
        const d = dTerra[i], lim = 5 + macio(gx, gy, 17, 25) * 5;
        if (d > lim * 2 + 3) { if (d < 74 && macio(gx + macio(gy, gx, 9, 32) * 14, gy, 15, 30) * 0.65 + macio(gx, gy, 41, 31) * 0.35 > 0.64 + d / 600) for (const f of q) if (f.d[i] === agua) f.d[i] = leito; continue; }
        for (const f of q) { const cor = f.d[i]; if (cor === agua) f.d[i] = d < lim ? raso : raso2; else if (cor === onda && d < lim * 1.6) f.d[i] = ondaR; }
      } else if (k === COD.parede && this.topoPx[i] && dLivre) {
        const d = dLivre[i]; if (d <= 2 || q[0].d[i] === PRETO) continue;
        const p = placa(gx, gy), a = placa(gx - 1, gy - 1), t = p.id % 5;
        let cor = p.fenda < 1.5 ? fenda : a.fenda < 1.5 ? fio : t === 0 ? rC : t < 3 ? rE : R;
        if (verde && d > 5 && dFace && dFace[i] < 1 + macio(gx, gy, 5, 26) * 5 && macio(gx, gy, 34, 81) >= 0.42) cor = verde[(gx * 5 + gy * 3) % 7 === 0 ? 1 : (gx + gy * 2) % 5 === 0 ? 2 : 0];
        else if (verde && macio(gx, gy, 44, 27) > 0.7 && macio(gx, gy, 9, 28) > 0.45) cor = verde[(gx * 3 + gy * 5) % 11 < 2 ? 1 : (gx + gy) % 6 === 0 ? 2 : 0];
        if (!negra) cor = fundo(cor, Math.max(0, Math.min(4, Math.floor((d - 13 + macio(gx, gy, 21, 29) * 12) / 13))));
        for (const f of q) f.d[i] = cor;
      }
    }
  }
  private massa(x: number, y: number) { return MASSA.includes(this.ch(x, y)); }
  /**
   * Paredões, pixel a pixel, seguindo o recorte: topo claro, beiço (que sobe nos maciços grossos e ondula), face riscada
   * com a vegetação do bioma pendurada, contorno e brilho do lado da luz. `e` (parede de escalar) e o vazio seguem retos.
   */
  private pintarRochas(q: Img[]) {
    const { W, H, c } = this, LP = W * T, AP = H * T, cl = this.classePx, tp = this.topoPx, q0 = q[0].d;
    const rocha = (gx: number, gy: number) => cl[Math.max(0, Math.min(AP - 1, gy)) * LP + Math.max(0, Math.min(LP - 1, gx))] === COD.parede;
    const face = (x: number, y: number) => x >= 0 && x < W && this.ch(x, y) === '#' && !this.massa(x, y + 1);
    const grossa = (x: number, y: number) => (face(x, y) && this.ch(x, y - 1) === '#' && y > 1 && this.ch(x, y - 2) === '#' ? 1 : 0);
    const verde = this.ts.periodos ? ({ chapada: 'UTt', ferrugem: 'LlT', pico: 'Llg', geada: 'ZSs' }[this.ts.nome] ?? 'vFf') : '';
    /** altura do beiço em cada coluna de pixel das faces, relativa ao topo do tile (negativa = sobe para o tile de cima); mureta de caverna é só face */
    const negra = this.ts.base.paredeTopo === 'k';
    const beico = new Int8Array(LP * H).fill(99);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (face(x, y)) for (let px = 0; px < T; px++) {
      const gx = x * T + px, u = (px + 0.5) / T, m = u < 0.5 ? grossa(x - 1, y) * (0.5 - u) + grossa(x, y) * (0.5 + u) : grossa(x, y) * (1.5 - u) + grossa(x + 1, y) * (u - 0.5);
      beico[y * LP + gx] = this.massa(x, y - 1) ? Math.round(macio(gx, y * T, 15, 93) * 3.4 - m * (1 + macio(gx, y * T, 27, 94) * 8)) : (negra ? 0 : 5) + Math.round(macio(gx, y * T, 12, 95) * 1.6);
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (this.ch(x, y) !== '#') continue;
      const arte = this.img('face', ruido(x, y, 4)), arteBaixo = this.img('face', ruido(x, y + 1, 4)), baixo = y + 1 < H && face(x, y + 1), eu = face(x, y);
      for (let py = 0; py < T; py++) for (let px = 0; px < T; px++) {
        const gx = x * T + px, gy = y * T + py, i = gy * LP + gx; if (cl[i] !== COD.parede) continue;
        // fundo: linhas abaixo do beiço (< 0 = topo); pe: linhas até o fim do tile da face
        const fundo = eu ? py - beico[y * LP + gx] : baixo ? py - T - beico[(y + 1) * LP + gx] : -1, pe = eu ? T - 1 - py : T * 2 - 1 - py;
        let cor: number;
        if (fundo < 0) { tp[i] = 1; cor = this.texel('parede', gx, gy, 0); } else {
          tp[i] = 0;
          cor = (eu ? arte : arteBaixo).get(px, fundo < 9 ? fundo : pe < 6 ? T - 1 - pe : 4 + (fundo % 6));
          const h = verde && macio(gx, (gy >> 5) * 32, 34, 81) >= 0.42 ? 2 + Math.floor(macio(gx, y * T, 3.2, 82) * 5) : 0;
          if (fundo >= 1 && fundo <= h) cor = c(fundo === h ? verde[2] : fundo < 3 && (gx * 3) % 5 < 2 ? verde[0] : verde[1]);
          else if (fundo > 2) { // parte recuada ao lado de um bloco que avança: some na sombra dele
            const lado = (d: number) => rocha(gx + d, gy) && gx + d >= 0 && gx + d < LP && !face((gx + d) >> 4, y) && !(y + 1 < H && face((gx + d) >> 4, y + 1) && beico[(y + 1) * LP + gx + d] <= py - T);
            if (px === 0 && lado(-1)) cor = c('k'); else if (px < 3 && lado(-1 - px)) cor = c('r'); else if (px === T - 1 && lado(1)) cor = c('k');
          }
        }
        // contorno e brilho
        const n = rocha(gx, gy - 1), s = rocha(gx, gy + 1), o = rocha(gx - 1, gy), l = rocha(gx + 1, gy);
        if (!n || !o || !l) cor = c('k'); else if (!s) cor = c((gx * 7) % 5 < 3 ? 'k' : 'r');
        else if (!rocha(gx, gy - 2) || (fundo < 0 && !rocha(gx - 1, gy - 1))) cor = c('Q');
        else if (!rocha(gx - 2, gy)) cor = c(fundo < 0 ? 'Q' : 'q');
        else if (!rocha(gx + 2, gy)) cor = c('r');
        else if (fundo < 0 && !rocha(gx, gy - 3) && ONDA[gx % ONDA.length] > 1) cor = c('q');
        q0[i] = cor;
      }
      // some no escuro perto do vazio fora do mapa
      const vazio = (i: number, j: number) => this.ch(x + i, y + j) === ' ';
      if (vazio(0, -1)) q[0].ret(x * T, y * T, T, 3, PRETO); if (vazio(-1, 0)) q[0].ret(x * T, y * T, 3, T, PRETO);
      if (vazio(1, 0)) q[0].ret(x * T + T - 3, y * T, 3, T, PRETO); if (vazio(0, 1)) q[0].ret(x * T, y * T + T - 3, T, 3, PRETO);
      for (let py = 0; py < T; py++) for (let px = 0; px < T; px++) { const i = (y * T + py) * LP + x * T + px; if (cl[i] === COD.parede) for (const f of q) f.d[i] = q0[i]; }
    }
  }
  /** parede de escalar (`e`) e vazio (espaço) */
  private pintarParede(q: Img[], x: number, y: number) {
    const c = this.c, t = new Img(T, T);
    if (this.ch(x, y) === ' ') { t.ret(0, 0, T, T, PRETO); for (const f of q) f.colar(t, x * T, y * T); return; }
    const livreN = !this.massa(x, y - 1), livreS = !this.massa(x, y + 1), face = this.img('face', ruido(x, y, 4)), continua = this.ch(x, y - 1) === 'e';
    for (let py = 0; py < T; py++) for (let px = 0; px < T; px++) { const i = (y * T + py) * this.W * T + x * T + px; this.classePx[i] = COD.parede; this.topoPx[i] = 0; }
    t.colar(face, 0, 0);
    if (continua) for (let py = 0; py < 2; py++) for (let px = 0; px < T; px++) t.set(px, py, face.get(px, py + 5));
    if (!livreS) for (let py = 13; py < T; py++) for (let px = 0; px < T; px++) t.set(px, py, face.get(px, py - 8));
    if (livreN && !continua) t.ret(0, 0, T, 1, c('k'));
    if (!this.massa(x - 1, y)) { t.ret(0, 0, 1, T, c('k')); t.ret(1, 1, 1, T - 2, c('q')); }
    if (!this.massa(x + 1, y)) { t.ret(T - 1, 0, 1, T, c('k')); t.ret(T - 2, 1, 1, T - 2, c('r')); }
    t.colar(this.img('trepadeira'), 0, 0);
    for (const f of q) f.colar(t, x * T, y * T);
  }

  private pintarCascata(q: Img[], x: number, y: number) {
    const c = this.c, base = this.img('cascata');
    const topo = this.ch(x, y - 1) !== 'w', pe = this.ch(x, y + 1) !== 'w';
    for (let f = 0; f < QUADROS; f++) for (let py = 0; py < T; py++) for (let px = 0; px < T; px++) {
      let cor = base.get(px, (py - f * 4 + 64) & 15);
      if (px === 0 && this.ch(x - 1, y) !== 'w') cor = c('k');
      if (px === T - 1 && this.ch(x + 1, y) !== 'w') cor = c('a');
      if (topo && py < 2) cor = py === 0 ? c('E') : (px + f) % 3 ? c('e') : c('E');
      if (pe && py >= 12) { const h = (px * 5 + f * 3 + py) % 7; cor = py >= 14 ? (h < 5 ? c('E') : c('e')) : h < 2 ? c('E') : cor; }
      q[f].set(x * T + px, y * T + py, cor);
    }
  }

  private pintarPonte(q: Img[], x: number, y: number) {
    const c = this.c, tabuas = this.img('ponte');
    const pt = (i: number, j: number) => this.ch(x + i, y + j) === '=';
    const ag = (i: number, j: number) => AGUA.includes(this.ch(x + i, y + j)) || this.massa(x + i, y + j);
    const vertical = (pt(0, -1) || pt(0, 1)) && !(pt(-1, 0) && pt(1, 0)) ? true : !pt(-1, 0) && !pt(1, 0) && ag(-1, 0) && ag(1, 0);
    const t = new Img(T, T);
    for (let py = 0; py < T; py++) for (let px = 0; px < T; px++) t.set(px, py, vertical ? tabuas.get(py, 3 + (px % 10)) : tabuas.get(px, 3 + (py % 10)));
    const cs = [c('k'), c('n'), c('m')];
    const guarda = (lado: 'n' | 's' | 'o' | 'l') => {
      for (let i = 0; i < T; i++) for (let j = 0; j < 3; j++) {
        if (lado === 'n') t.set(i, j, cs[j]); else if (lado === 's') t.set(i, T - 1 - j, cs[j === 0 ? 0 : 3 - j]);
        else if (lado === 'o') t.set(j, i, cs[j]); else t.set(T - 1 - j, i, cs[j === 0 ? 0 : 3 - j]);
      }
    };
    const borda = (i: number, j: number) => !pt(i, j) && ag(i, j);
    if (borda(0, -1)) guarda('n'); if (borda(0, 1)) guarda('s'); if (borda(-1, 0)) guarda('o'); if (borda(1, 0)) guarda('l');
    for (const f of q) f.colar(t, x * T, y * T);
  }

  /** junta tudo: chão em camadas → sombras → sprites por linha → camada alta */
  pintar(): ZonaPintada {
    const { W, H, c, zona, ts } = this;
    const q = Array.from({ length: QUADROS }, () => new Img(W * T, H * T));
    const alto = new Img(W * T, H * T);
    const animado = new Uint8Array(W * H);
    const sombra = new Uint8Array(W * T * H * T);
    const gramaAlta: [number, number][] = [];
    const dinamicos: { c: string; x: number; y: number }[] = [];
    const luzes: [number, number, number][] = [];
    const marcaSombra = (gx: number, gy: number) => { if (gx >= 0 && gy >= 0 && gx < W * T && gy < H * T && this.classePx[gy * W * T + gx] !== COD.parede && this.ch(gx >> 4, gy >> 4) !== 'w') sombra[gy * W * T + gx] = 1; };
    const elipseSombra = (cx: number, cy: number, rx: number, ry: number) => {
      for (let yy = -ry; yy <= ry; yy++) for (let xx = -rx; xx <= rx; xx++) if ((xx * xx) / (rx * rx) + (yy * yy) / (ry * ry) <= 1) marcaSombra(cx + xx, cy + yy);
    };
    // 1) chão
    this.mapearSolos(); this.pintarSolos(q); this.pintarRochas(q);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const ch = this.ch(x, y);
      if (ch === 'e' || ch === ' ') this.pintarParede(q, x, y);
      for (let py = 0; py < T && !animado[y * W + x]; py++) for (let px = 0; px < T; px++) { const v = this.classePx[(y * T + py) * W * T + x * T + px]; if (v === COD.agua || v === COD.perigo) { animado[y * W + x] = 1; break; } }
      if (ch === 'w') this.pintarCascata(q, x, y);
      if (ch === 'd') for (let f = 0; f < QUADROS; f++) q[f].colar(this.img('funda', f >> 1), x * T, y * T);
      if (ch === '=') {
        this.pintarPonte(q, x, y);
        if (AGUA.includes(this.ch(x, y + 1))) for (let i = 0; i < T; i++) { marcaSombra(x * T + i, (y + 1) * T); marcaSombra(x * T + i, (y + 1) * T + 1); }
      }
    }
    // sombra dos paredões sobre o chão vizinho (luz de cima-esquerda)
    const LP = W * T, rocha = (i: number) => this.classePx[i] === COD.parede;
    for (let gy = 0; gy < H * T; gy++) for (let gx = 0; gx < LP; gx++) {
      const i = gy * LP + gx; if (rocha(i)) continue;
      const n = 3 + (ONDA[gx % ONDA.length] > 1 ? 1 : 0); let sob = false;
      for (let j = 1; j <= n && !sob; j++) sob = (gy >= j && rocha(i - j * LP)) || (j < 4 && gx >= j && rocha(i - j));
      if (sob) marcaSombra(gx, gy);
    }
    // 1b) luz e relevo do chão, depois as miudezas
    this.tonalizar(q);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ('.~:;'.includes(this.ch(x, y))) this.detalhar(q, x, y);
    // 2) sombras de árvores, moitas, pedras e objetos
    const objetos = (zona.objetos ?? []).map((sp) => {
      const info = this.catalogo[sp.o];
      if (!info) throw new Error(`zona ${zona.id}: objeto "${sp.o}" não está no catálogo`);
      return { sp, info, arte: pintarObjeto(sp.o, { c, ts, spawn: sp, info }) };
    });
    const arvores = new Map<number, ReturnType<(typeof ARVORES)[string]>>();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const ch = this.ch(x, y);
      if (ch === 'T' || ch === 't') {
        const especie = ch === 't' ? ts.arvoreSacudivel : ts.arvore[ruido(x, y, 21) % 5 < 4 ? 0 : Math.min(1, ts.arvore.length - 1)];
        const pintor = ARVORES[especie];
        if (!pintor) throw new Error(`tileset ${ts.nome}: árvore "${especie}" não existe`);
        const a = pintor(this.coresDaCopa(x, y), ruido(x, y, 6) % 4);
        arvores.set(y * W + x, a);
        const [jx, jy] = this.balanco(x, y); elipseSombra(x * T + 10 + jx, y * T + 13 + jy, a.sombra[0], a.sombra[1]);
      } else if (ch === 'b' || ch === 'M') elipseSombra(x * T + 9, y * T + 14, 8, 2);
      else if (ch === 'v') for (let i = 0; i < T; i++) { marcaSombra(x * T + i, y * T + 13); if (ONDA[(x * T + i) % ONDA.length]) marcaSombra(x * T + i, y * T + 14); }
      else if (ch === '<') for (let j = 0; j < T; j++) marcaSombra(x * T + 3, y * T + j);
      else if (ch === 'f') for (let i = 3; i < 13; i++) marcaSombra(x * T + i + 2, y * T + 15);
    }
    for (const { sp, info, arte } of objetos) {
      const x0 = sp.x * T, yBase = (sp.y + 1) * T, larg = info.w * T, altura = info.h * T;
      const tipo = arte.sombra ?? 'caixa';
      if (tipo === 'caixa') {
        for (let j = 5; j < altura + 3; j++) for (let i = 0; i < 5; i++) if (j - i > 2) marcaSombra(x0 + larg + i, yBase - altura + j);
        for (let i = 4; i < larg + 4; i++) for (let j = 0; j < 3; j++) marcaSombra(x0 + i, yBase + j);
      } else if (tipo === 'elipse') elipseSombra(x0 + (larg >> 1) + 2, yBase - 2, Math.max(6, (larg >> 1) + 1), 3);
      for (const [lx, ly, r] of arte.luzes ?? []) luzes.push([x0 - ((arte.img.w - larg) >> 1) + lx, yBase - arte.img.h + ly, r]);
    }
    for (const f of q) for (let i = 0; i < sombra.length; i++) if (sombra[i]) { const s = this.sombraTab.get(f.d[i]); if (s !== undefined) f.d[i] = s; }

    // 3) sprites, de cima para baixo (quem está mais ao sul cobre quem está ao norte)
    const todos = (fn: (f: Img, i: number) => void) => q.forEach(fn);
    /** cola com a base alinhada ao pé do tile; o que passa do topo do tile vai para a camada alta */
    const erguer = (img: Img, x: number, y: number, linhasAltas: number) => {
      const [jx, jy] = this.balanco(x, y), dx = x * T + 8 - (img.w >> 1) + jx, dy = (y + 1) * T - img.h + jy;
      const corte = img.h - T - 0;
      if (corte > 0 && linhasAltas !== 0) { alto.colar(img.recorte(0, 0, img.w, corte), dx, dy); const base = img.recorte(0, corte, img.w, T); todos((f) => f.colar(base, dx, dy + corte)); }
      else todos((f) => f.colar(img, dx, dy));
    };
    const tufo = pix(['L..l..', 'l.Ll.L', 'gLlgLl', '.GgGg.'], { L: this.c('L'), l: this.c('l'), g: this.c('g'), G: this.c('G') });
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const ch = this.ch(x, y), X = x * T, Y = y * T, h = ruido(x, y, 2);
        if (ch !== '"' && this.capim(x, y)) { const g = this.moita(x, y, h); todos((f) => f.colar(g, X, Y)); }
        switch (ch) {
          case ',': {
            const chaoLiso = this.classePx[(Y + 8) * W * T + X + 8] === COD.base;
            if (!chaoLiso) { todos((f) => f.colar(this.img('decor', h), X, Y, { espelhar: ((h >>> 5) & 1) === 1 })); break; }
            // campo grande: as flores crescem em manchas (cheias, ralas, limpas), nunca uma por tile em fila
            const campo = this.campoDeFlor(x, y), d = campo ? macio(X + 8, Y + 8, 44, 81) : 1, pes = d > 0.6 ? 4 : d > 0.5 ? 2 : d > 0.4 ? 1 : 0;
            if (pes) this.florir(q, x, y, pes, h % 3 === 0, campo);
            else if (h % 5 === 0) todos((f) => f.colar(tufo, X + ((h >>> 4) % 9), Y + ((h >>> 8) % 10)));
            if (pes && h % 3 === 0) animado[y * W + x] = 1;
            break;
          }
          case '"': {
            const g = this.moita(x, y, h);
            const qs = [g, balancar(g, [0, 1, 2, 3, 8, 9, 10], 1), g, balancar(g, [0, 1, 2, 8, 9], -1)];
            animado[y * W + x] = 1; gramaAlta.push([x, y]);
            todos((f, i) => f.colar(qs[(i + (x + y)) % 4], X, Y));
            break;
          }
          case 'T': case 't': erguer(arvores.get(y * W + x)!.img, x, y, 1); break;
          case 'b': { const [jx, jy] = this.balanco(x, y), m = this.arbusto(x, y); todos((f) => f.colar(m, X + (jx >> 1), Y - 1 + (jy >> 1), { espelhar: ((h >> 7) & 1) === 1 })); break; }
          case 'f': {
            const liga = (i: number, j: number) => this.ch(x + i, y + j) === 'f';
            const hh = this.img('cercaH'), vv = this.img('cercaV');
            todos((f) => {
              if (liga(0, -1)) f.colar(vv.recorte(0, 0, T, 8), X, Y);
              if (liga(-1, 0)) f.colar(hh.recorte(0, 0, 8, T), X, Y);
              if (liga(1, 0)) f.colar(hh.recorte(8, 0, 8, T), X + 8, Y);
              f.colar(this.img('cercaPoste'), X, Y);
              if (liga(0, 1)) f.colar(vv.recorte(0, 8, T, 8), X, Y + 8);
            });
            break;
          }
          case 'c': case 'p': case 'r': dinamicos.push({ c: ch, x, y }); break;
          case 'v': todos((f) => f.colar(this.img('salienciaV'), X, Y)); break;
          case '<': todos((f) => f.colar(this.img('salienciaE'), X, Y)); break;
          case '>': todos((f) => f.colar(this.img('salienciaE'), X, Y, { espelhar: true })); break;
          case 'C': todos((f) => f.colar(this.img('canteiro'), X, Y)); break;
          case 'o': todos((f) => f.colar(this.img('buraco'), X, Y)); break;
          case 'M': todos((f) => f.colar(this.img('movel'), X, Y - 1)); break;
        }
      }
      for (const { sp, info, arte } of objetos) {
        if (sp.y !== y) continue;
        const x0 = sp.x * T - ((arte.img.w - info.w * T) >> 1), y0 = (sp.y + 1) * T - arte.img.h, corte = arte.img.h - info.h * T;
        if (corte > 0) alto.colar(arte.img.recorte(0, 0, arte.img.w, corte), x0, y0);
        const quadrosObj = arte.quadros ?? [arte.img];
        todos((f, i) => { const im = quadrosObj[i % quadrosObj.length]; f.colar(im.recorte(0, Math.max(0, corte), im.w, im.h - Math.max(0, corte)), x0, y0 + Math.max(0, corte)); });
        if (arte.quadros) for (let j = 0; j < info.h; j++) for (let i = 0; i < info.w; i++) if (sp.x + i < W && sp.y - j >= 0) animado[(sp.y - j) * W + sp.x + i] = 1;
      }
    }
    // 4) máscara de luz noturna
    const luz = new Uint8Array(W * T * H * T);
    for (const [lx, ly, r] of luzes) for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) {
      const gx = lx + xx, gy = ly + yy;
      if (gx < 0 || gy < 0 || gx >= W * T || gy >= H * T) continue;
      const d = Math.hypot(xx, yy * 1.25) / r + (((gx + gy) & 1) ? 0.04 : 0);
      const nivel = d <= 0.62 ? 2 : d <= 1 ? 1 : 0;
      if (nivel > luz[gy * W * T + gx]) luz[gy * W * T + gx] = nivel;
    }
    const cn = ts.construcao;
    const acesas = new Map<number, number>([[hex(cn.vidro), hex(cn.vidroNoite)], [hex(cn.luz), hex(cn.luzNoite)]]);
    for (const l of ts.acesas ?? []) acesas.set(c(l), c(l));
    return { larg: W, alt: H, quadros: q, alto, animado, luz, gramaAlta, dinamicos, luzes, acesas };
  }
}
export { VAZIO };
