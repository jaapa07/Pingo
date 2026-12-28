/**
 * Enfeites das zonas abertas (v2 do cenário): orla irregular da mata, quintal ao lado de cada casa, postes nas ruas,
 * coisas de praia, bosquetes e pedras nos vazios, e grama alta sem quinas. É uma função pura da própria zona (variação
 * fixa por posição, sem sorteio): o bake, o jogo e o verificador enxergam o mesmo mapa.
 *
 * Garantias (conferidas por `npx tsx tools/testes/enfeites.ts`):
 *  - só mexe em chão liso (`.` `,`; na praia, `;`) e nas beiradas da grama alta; nunca em caminho, água, parede ou obstáculo;
 *  - o que bloqueia só entra se o anel em volta continuar ligado e sem corredor de 1 tile: nenhuma passagem se fecha;
 *  - o tile de porta, saída, pessoa, item e placa nunca muda; em volta deles e na linha de visão dos treinadores fica livre;
 *  - copa e telhado nunca cobrem o que o jogador precisa enxergar (canteiro, item, pessoa, placa, trilha).
 */
import type { ObjetoSpawn, ZonaDef } from '../../core/tipos';
import { CATALOGO_EXTERIOR } from '../catalogo-objetos';

/** peça da grade (`T` árvore, `b` moita, `,` flores) ou objeto do catálogo */
type Peca = string;
type Grupo = [Peca, number, number][];
interface Bioma { nobres: string[]; quintal: string[]; solto: string[]; campo: string[]; praia?: string[] }
const BIOMAS: Record<string, Bioma> = {
  costa: { nobres: ['ipe-roxo', 'coqueiro', 'ipe-amarelo', 'coqueiro'], quintal: ['varal', 'horta', 'barris', 'bicicleta', 'hibisco', 'rede-secando', 'pilha-lenha'], solto: ['banco', 'mesa-praca', 'balanco', 'poco'], campo: ['pedra', 'hibisco', 'toco', 'bromelia'], praia: ['guarda-sol', 'cocos', 'rede-secando', 'castelo-areia', 'pedra', 'remos-boia', 'peixes', 'pipa'] },
  mata: { nobres: ['ipe-amarelo', 'ipe-roxo'], quintal: ['horta', 'varal', 'pilha-lenha', 'colmeia', 'barris', 'hibisco'], solto: ['banco', 'poco', 'mesa-praca', 'joao-de-barro'], campo: ['tronco-caido', 'toco', 'bromelia', 'samambaia', 'pedra'] },
  serra: { nobres: ['araucaria', 'ipe-roxo'], quintal: ['pilha-lenha', 'floreira', 'varal', 'barris', 'horta', 'bicicleta'], solto: ['banco', 'poco', 'mesa-praca'], campo: ['pedra', 'toco', 'tronco-caido', 'hibisco'] },
  ferrugem: { nobres: ['cupinzeiro'], quintal: ['tambores', 'varal', 'barris', 'bicicleta', 'vagonete-minerio', 'pilha-lenha'], solto: ['vagonete-minerio', 'tambores', 'engrenagem', 'banco'], campo: ['pedra', 'toco', 'pedra', 'tronco-caido'] },
  cerrado: { nobres: ['ipe-amarelo', 'cupinzeiro', 'ipe-roxo'], quintal: ['horta', 'varal', 'feno-campo', 'barris', 'pilha-lenha', 'bicicleta'], solto: ['carroca', 'joao-de-barro', 'poco', 'cata-vento', 'espantalho'], campo: ['cupinzeiro', 'pedra', 'toco', 'florada'] },
  pantanal: { nobres: ['buriti', 'ipe-roxo'], quintal: ['rede-secando', 'barris', 'varal', 'horta', 'remos-boia'], solto: ['joao-de-barro', 'banco', 'carroca', 'feno-campo'], campo: ['tronco-caido', 'samambaia', 'toco', 'hibisco'] },
  chapada: { nobres: ['cacto'], quintal: ['barris', 'varal', 'pilha-lenha', 'horta', 'bicicleta'], solto: ['carroca', 'poco', 'cata-vento', 'banco'], campo: ['pedra', 'cacto', 'bromelia', 'toco'] },
  brejo: { nobres: ['tronco-caido'], quintal: ['remos-boia', 'barris', 'pilha-lenha', 'varal', 'peixes'], solto: ['banco', 'poco', 'toco'], campo: ['toco', 'samambaia', 'tronco-caido', 'bromelia'] },
  geada: { nobres: ['araucaria'], quintal: ['pilha-lenha', 'boneco-neve', 'barris', 'varal'], solto: ['boneco-neve', 'banco', 'poco'], campo: ['pedra', 'toco', 'tronco-caido'] },
  planalto: { nobres: ['ipe-roxo', 'ipe-amarelo'], quintal: ['floreira', 'bicicleta', 'horta', 'varal', 'barris'], solto: ['mesa-praca', 'banco', 'relogio-praca'], campo: ['pedra', 'hibisco', 'toco'] },
  pico: { nobres: ['araucaria'], quintal: ['pilha-lenha', 'barris', 'boneco-neve'], solto: ['pilha-lenha', 'boneco-neve'], campo: ['pedra', 'toco'] },
};
/** lugares fechados: `luz` são as peças que brilham no escuro, `beira` encosta no paredão, `solto` vai no meio dos salões */
interface Toca { luz: [string, string?][]; beira: [string, string?][]; solto: [string, string?][] }
const TOCAS: Record<string, Toca> = {
  caverna: { luz: [['cogumelo-luz', 'azul'], ['cristal', 'nevoa'], ['cogumelo-luz', 'verde'], ['cristal', 'pampa'], ['cogumelo-luz', 'rosa'], ['cristal', 'mar']], beira: [['estalagmites'], ['pedra'], ['T'], ['estalagmites'], ['pedra-grande']], solto: [['poca'], ['estalagmites'], ['poca'], ['pedra']] },
  submerso: { luz: [['anemona', 'rosa'], ['esponja', 'amarela'], ['anemona', 'laranja'], ['esponja', 'roxa'], ['anemona', 'azul']], beira: [['algas'], ['coral'], ['algas'], ['pedra'], ['T'], ['algas']], solto: [['concha'], ['algas'], ['coral'], ['anemona', 'roxa']] },
};
/** arranjos de mata: atrás a árvore, na frente o que é baixo; a primeira peça é a âncora */
const BOSQUES: Grupo[] = [
  [['T', 0, 0], ['T', 1, 0], ['b', 2, 0], ['b', 0, 1], ['samambaia', 1, 1]],
  [['T', 0, 0], ['T', 1, -1], ['b', 1, 0], ['b', -1, 0], ['florada', 0, 1]],
  [['T', 0, 0], ['b', 1, 0], ['b', -1, 0], ['samambaia', 0, 1], ['T', 0, -1]],
  [['T', 0, 0], ['T', -1, 0], ['T', 0, -1], ['b', 1, 0], ['samambaia', -1, 1]],
  [['T', 0, 0], ['b', 0, 1], ['florada', 1, 0]],
];
const LIVRE = '.,:;"%=+', OCUPA = 1, RESPEITA = 2, MARGEM = 4, VER = 8, ATRAS = 16;
function ruido(x: number, y: number, s: number): number {
  let h = (Math.imul(x, 0x27d4eb2d) ^ Math.imul(y, 0x165667b1) ^ Math.imul(s, 0x9e3779b1)) >>> 0;
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}
const semente = (id: string) => [...id].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 7);

/** peças postas à mão numa zona: [objeto, x, y, cor?] com (x, y) no canto inferior esquerdo */
export const vida = (...l: [string, number, number, string?][]): ObjetoSpawn[] => l.map(([o, x, y, cor]) => ({ o, x, y, ...(cor ? { cor } : {}) }));

/** zonas como foram desenhadas, para o teste comparar */
export const ORIGINAIS = new Map<string, ZonaDef>();
/** a zona decorada; a conta só é feita quando alguém lê a grade ou os objetos dela (abrir o jogo não paga por 49 mapas) */
export function enfeitar(z: ZonaDef): ZonaDef {
  ORIGINAIS.set(z.id, z);
  let d: ZonaDef | undefined; const pronta = () => (d ??= decorar(z));
  return { ...z, get mapaChars() { return pronta().mapaChars; }, get objetos() { return pronta().objetos; } };
}
function decorar(z: ZonaDef): ZonaDef {
  const bio = BIOMAS[z.tileset], toca = TOCAS[z.tileset]; if (!bio && !toca) return z;
  const H = z.mapaChars.length, W = z.mapaChars[0].length, s = semente(z.id), cidade = z.tipo === 'cidade';
  const g = z.mapaChars.map((l) => [...l]), novos: ObjetoSpawn[] = [], fl = new Uint8Array(W * H), intocavel = new Set<number>();
  const em = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H;
  const marca = (x0: number, y0: number, x1: number, y1: number, v: number) => { for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) fl[y * W + x] |= v; };
  const ocupar = (o: ObjetoSpawn) => {
    const c = CATALOGO_EXTERIOR[o.o]; if (!c) return;
    c.colisao.forEach((l, j) => [...l].forEach((ch, i) => { const x = o.x + i, y = o.y - c.h + 1 + j; if (em(x, y)) { fl[y * W + x] |= (ch === '.' ? RESPEITA : OCUPA) | VER; intocavel.add(y * W + x); } }));
    marca(o.x - 1, o.y - c.h - c.alto, o.x + c.w, o.y + 1, MARGEM);
    if (c.alto) marca(o.x, o.y - c.h - c.alto + 1, o.x + c.w - 1, o.y - c.h, ATRAS);
  };
  for (const o of z.objetos ?? []) ocupar(o);
  const perto = (x: number, y: number, r: number, w = 1, h = 1) => { marca(x - r, y - r, x + w - 1 + r, y + h - 1 + r, RESPEITA); marca(x, y, x + w - 1, y + h - 1, VER); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) intocavel.add((y + j) * W + x + i); };
  for (const w of z.warps) { if (w.tipo === 'porta') { perto(w.x, w.y, 0); marca(w.x, w.y, w.x, w.y + 2, RESPEITA | VER); } else perto(w.x, w.y, 2); }
  for (const n of z.npcs ?? []) {
    perto(n.x, n.y, n.mov === 'vagar' || n.mov === 'rota' ? 2 : 1);
    if (n.treinador) { const v = (n.visao ?? 4) + 1; marca(n.x - v, n.y, n.x + v, n.y, RESPEITA); marca(n.x, n.y - v, n.x, n.y + v, RESPEITA); }
  }
  for (const i of z.itens ?? []) perto(i.x, i.y, 1);
  for (const p of z.placas ?? []) perto(p.x, p.y, 1);
  for (const p of z.portoes ?? []) perto(p.x, p.y, 2, p.w, p.h);
  for (const t of z.gatilhos ?? []) perto(t.x, t.y, 2, t.w, t.h);
  if (z.pouso) perto(z.pouso[0], z.pouso[1], 2);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = g[y][x]; if ('Ctocpr'.includes(c)) marca(x, y, x, y, VER); if ('Ctcrev<>o='.includes(c)) marca(x - 1, y - 1, x + 1, y + 1, RESPEITA); if (c === 'p') marca(x - 2, y - 2, x + 2, y + 2, RESPEITA); if (c === ':') marca(x, y, x, y, VER); }

  const liso = (x: number, y: number, chao: string) => em(x, y) && chao.includes(g[y][x]) && !(fl[y * W + x] & (OCUPA | RESPEITA)) && !intocavel.has(y * W + x);
  const anda = (x: number, y: number) => em(x, y) && LIVRE.includes(g[y][x]) && !(fl[y * W + x] & OCUPA);
  /** o bloco w×h com base em (x, y) cabe sem partir o caminho em volta nem deixar vão de 1 tile */
  const cabe = (x: number, y: number, w: number, h: number, chao: string, folgado = true): boolean => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!liso(x + i, y - j, chao)) return false;
    const anel: [number, number, number, number][] = []; // x, y, direção para fora (0,0 = quina)
    for (let i = -1; i <= w; i++) anel.push([x + i, y - h, 0, i < 0 || i === w ? 0 : -1]);
    for (let j = h - 1; j >= 0; j--) anel.push([x + w, y - j, 1, 0]);
    for (let i = w; i >= -1; i--) anel.push([x + i, y + 1, 0, i < 0 || i === w ? 0 : 1]);
    for (let j = 0; j < h; j++) anel.push([x - 1, y - j, -1, 0]);
    const an = anel.map(([a, b]) => anda(a, b));
    if (folgado) for (let k = 0; k < anel.length; k++) { const [a, b, i, j] = anel[k]; if (an[k] && (i || j) && !anda(a + i, b + j)) return false; }
    if (an.every(Boolean)) return true;
    let trechos = 0;
    for (let k = 0; k < an.length; k++) if (an[k] && !an[(k + an.length - 1) % an.length]) { let lado = false; for (let m = k; an[m % an.length]; m++) if (anel[m % an.length][2] || anel[m % an.length][3]) lado = true; if (lado) trechos++; }
    return trechos === 1;
  };
  /** nada importante atrás da peça alta */
  const limpoAtras = (x: number, y: number, w: number, h: number, alto: number, aba: number) => { for (let j = 0; j < alto; j++) for (let i = -aba; i < w + aba; i++) if (em(x + i, y - h - j) && fl[(y - h - j) * W + x + i] & VER) return false; return true; };
  const naSombra = (x: number, y: number, w: number) => { for (let i = -1; i <= w; i++) for (const j of [1, 2]) if (em(x + i, y + j) && g[y + j][x + i] === 'T') return true; return false; };
  const poe = (peca: Peca, x: number, y: number, op: { chao?: string; margem?: boolean; justo?: boolean; cor?: string } = {}): boolean => {
    const chao = op.chao ?? '.,';
    if (!em(x, y) || (!op.margem && fl[y * W + x] & MARGEM)) return false;
    if (peca !== 'T' && fl[y * W + x] & ATRAS) return false; // sumiria atrás de um telhado, poste ou varal
    if (peca === ',') { if (!liso(x, y, '.')) return false; g[y][x] = ','; return true; }
    if (peca === 'T' || peca === 'b') {
      if (!cabe(x, y, 1, 1, chao, !op.justo) || (peca === 'T' && !limpoAtras(x, y, 1, 1, 2, 1))) return false;
      g[y][x] = peca; fl[y * W + x] |= OCUPA; return true;
    }
    const c = CATALOGO_EXTERIOR[peca]; if (naSombra(x, y, c.w) || !limpoAtras(x, y, c.w, c.h, c.alto, 0)) return false;
    if (c.colisao.every((l) => !l.includes('#'))) { for (let j = 0; j < c.h; j++) for (let i = 0; i < c.w; i++) if (!liso(x + i, y - j, chao)) return false; }
    else if (!cabe(x, y, c.w, c.h, chao, !op.justo)) return false;
    const o: ObjetoSpawn = { o: peca, x, y, ...(op.cor ? { cor: op.cor } : {}) }; novos.push(o);
    if (c.alto) marca(x, y - c.h - c.alto + 1, x + c.w - 1, y - c.h, ATRAS);
    c.colisao.forEach((l, j) => [...l].forEach((ch, i) => { const k = (y - c.h + 1 + j) * W + x + i; fl[k] |= (ch === '.' ? RESPEITA : OCUPA) | VER; intocavel.add(k); }));
    return true;
  };

  const pronta = (): ZonaDef => ({ ...z, mapaChars: g.map((l) => l.join('')), objetos: [...(z.objetos ?? []), ...novos] });
  if (toca) {
    // gruta e fundo do mar: luzes espalhadas, pedras no pé do paredão e um ou outro enfeite no meio dos salões
    const chao = '.,%', muro = (x: number, y: number) => !em(x, y) || g[y][x] === '#', pes: [number, number, number][] = [], meios: [number, number, number][] = [], postas: [number, number][] = [];
    let area = 0;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (!chao.includes(g[y][x])) continue; area++;
      if (!liso(x, y, chao)) continue;
      const n = muro(x, y - 1), dos = muro(x - 1, y) || muro(x + 1, y);
      if (n || dos) pes.push([x, y, (ruido(x, y, s + 11) % 1000) - (n ? 300 : 0) - (n && dos ? 300 : 0)]); else if (!muro(x, y + 1)) meios.push([x, y, ruido(x, y, s + 12) % 1000]);
    }
    const espalhar = (cand: [number, number, number][], pecas: [string, string?][], quantas: number, longe: number, minhas: [number, number][] = []) => {
      let vez = s; cand.sort((a, b) => a[2] - b[2]);
      for (const [x, y] of cand) {
        if (minhas.length >= quantas) return;
        if (minhas.some(([a, b]) => Math.hypot(a - x, b - y) < longe) || postas.some(([a, b]) => Math.max(Math.abs(a - x), Math.abs(b - y)) < 2)) continue;
        const [peca, cor] = pecas[vez % pecas.length]; if (poe(peca, x, y, { chao, cor })) { vez++; minhas.push([x, y]); postas.push([x, y]); }
      }
    };
    espalhar(pes, toca.luz, Math.max(3, Math.round(area / 48)), 6.5); espalhar(pes, toca.beira, Math.round(area / 20), 3.2); espalhar(meios, toca.solto, Math.round(area / 45), 5);
    return pronta();
  }
  // 1) praça: chão calçado em volta de cada fonte que estava solta na grama, com um vaso em cada quina
  if (cidade) for (const o of z.objetos ?? []) if (o.o === 'fonte') {
    for (let y = o.y - 3; y <= o.y + 2; y++) for (let x = o.x - 2; x <= o.x + 3; x++) {
      const quina = (y === o.y - 3 || y === o.y + 2) && (x === o.x - 2 || x === o.x + 3);
      if (em(x, y) && !quina && !intocavel.has(y * W + x) && (g[y][x] === '.' || g[y][x] === ',')) { g[y][x] = ':'; marca(x, y, x, y, VER); }
    }
    for (let y = o.y - 1; y <= o.y; y++) for (let x = o.x; x <= o.x + 1; x++) if (em(x, y) && '.,'.includes(g[y][x])) g[y][x] = ':'; // o piso segue por baixo da fonte
    for (const [i, j] of [[-2, -3], [3, -3], [-2, 2], [3, 2]]) poe('vaso', o.x + i, o.y + j, { margem: true });
  }
  // 2) grama alta: apara as quinas e solta uns tufos para fora
  const alta = (x: number, y: number) => em(x, y) && z.mapaChars[y][x] === '"';
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    if (intocavel.has(y * W + x)) continue;
    const r = ruido(x, y, s) % 100, v = [alta(x, y - 1), alta(x + 1, y), alta(x, y + 1), alta(x - 1, y)], n = v.filter(Boolean).length;
    if (alta(x, y)) {
      // só apara quina de mancha grande: numa touceira pequena sobraria uma cruz
      const corre = (i: number, j: number) => { let t = 0; while (alta(x + i * t, y + j * t)) t++; return t; };
      if (n === 2 && v[0] !== v[2] && v[1] !== v[3] && corre(v[1] ? 1 : -1, 0) >= 6 && corre(0, v[2] ? 1 : -1) >= 4 && r < 75) g[y][x] = '.';
    } else if (g[y][x] === '.' && n === 1 && r < 22) {
      let limpo = true; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (!'.,"'.includes(z.mapaChars[y + j][x + i])) limpo = false;
      if (limpo) g[y][x] = '"';
    }
  }
  // 3) quintal: uma coisa de cada lado da casa e vasos na porta
  if (cidade) (z.objetos ?? []).filter((o) => o.o.startsWith('casa')).forEach((o, n) => {
    const c = CATALOGO_EXTERIOR[o.o], porta = o.x + (c.porta?.[0] ?? 0), q = bio.quintal, k0 = (s % q.length) + n * 2;
    for (const lado of [0, 1]) for (let t = 0; t < q.length; t++) {
      const peca = q[(k0 + lado + t) % q.length], p = CATALOGO_EXTERIOR[peca], x = lado ? o.x - p.w : o.x + c.w;
      if (poe(peca, x, o.y, { margem: true }) || poe(peca, x, o.y - 1, { margem: true })) break;
    }
    if (ruido(o.x, o.y, s) % 4 < 3) { const cor = ['rosa', 'vermelha', 'amarela', 'branca', 'roxa'][(s + n) % 5]; for (const i of [-1, 1]) poe(z.tileset === 'geada' || z.tileset === 'pico' ? 'pilha-lenha' : 'vaso', porta + i, o.y + 1, { margem: true, justo: true, cor }); }
  });
  // 4) postes nas ruas: a cada tantos passos, encostados na calçada
  if (cidade) {
    const postes: [number, number][] = (z.objetos ?? []).filter((o) => o.o === 'poste' || o.o === 'relogio-praca').map((o) => [o.x, o.y]);
    for (let y = 3; y < H - 1 && postes.length < 9; y++) for (let x = 2; x < W - 2 && postes.length < 9; x++) {
      if (g[y + 1]?.[x] !== ':' && g[y][x - 1] !== ':' && g[y][x + 1] !== ':') continue;
      if (ruido(x, y, s + 5) % 3 || postes.some(([a, b]) => Math.hypot(a - x, (b - y) * 1.2) < 9)) continue;
      if (poe('poste', x, y)) postes.push([x, y]);
    }
  }
  // 5) praia: guarda-sol, cocos, redes… sempre com a areia larga em volta
  if (bio.praia) {
    const usados: [number, number][] = []; let k = s;
    for (let y = 2; y < H - 1; y++) for (let x = 2; x < W - 3; x++) {
      if (g[y][x] !== ';' || ruido(x, y, s + 6) % 5 || usados.some(([a, b]) => Math.max(Math.abs(a - x), Math.abs(b - y)) < 5)) continue;
      const peca = bio.praia[k % bio.praia.length], pw = CATALOGO_EXTERIOR[peca].w; let seco = true;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= pw; i++) if ('~d'.includes(g[y + j]?.[x + i] ?? '~')) seco = false;
      if (seco && poe(peca, x, y, { chao: ';' })) { usados.push([x, y]); k++; }
    }
  }
  // 6) orla da mata: árvores e moitas avulsas quebram a parede reta de copas
  const mata = (x: number, y: number) => !em(x, y) || g[y][x] === 'T';
  const orla: [number, number, number][] = [];
  for (let y = 2; y < H - 1; y++) for (let x = 1; x < W - 1; x++) for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (liso(x, y, '.,') && mata(x + i, y + j) && mata(x + 2 * i, y + 2 * j)) { orla.push([x, y, (ruido(x >> 1, y >> 1, s + 7) % 100) * 0.6 + (ruido(x, y, s + 8) % 100) * 0.4]); break; }
  for (const [x, y, r] of orla) if (r < 40) poe('T', x, y); else if (r < 52) poe('b', x, y); else if (r < 60) poe(z.tileset === 'ferrugem' || z.tileset === 'chapada' ? 'pedra' : 'samambaia', x, y);
  // 7) vazios: do maior para o menor, um arranjo por vez
  const folga = (x: number, y: number) => { let r = 0; for (; r < 6; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r && !(liso(x + i, y + j, '.,') && !(fl[(y + j) * W + x + i] & MARGEM))) return r; return r; };
  const cand: [number, number, number][] = [];
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) { const f = folga(x, y); if (f >= 2) cand.push([f * 1000 + (ruido(x, y, s + 1) % 1000), x, y]); }
  cand.sort((a, b) => b[0] - a[0]);
  const postos: [number, number][] = []; let vez = s;
  const flores = (x: number, y: number, raio: number) => { for (let j = -raio; j <= raio; j++) for (let i = -raio; i <= raio; i++) if (Math.hypot(i, j) <= raio + 0.3 && ruido(x + i, y + j, s + 3) % 5 < 3) poe(',', x + i, y + j); };
  for (const [, x, y] of cand) {
    const f = folga(x, y); if (f < 2 || postos.some(([a, b]) => Math.max(Math.abs(a - x), Math.abs(b - y)) < (f >= 4 ? 5 : 4))) continue;
    const r = ruido(x, y, s + 2) % 100; let ok = false;
    if (cidade && f >= 3 && r < 30) { for (let t = 0; t < bio.solto.length && !ok; t++) ok = poe(bio.solto[(vez + t) % bio.solto.length], x - 1, y); vez++; if (ok) poe('florada', x + 2, y + 1); }
    if (!ok && r < 48) { ok = poe(bio.nobres[vez++ % bio.nobres.length], x, y); if (ok) flores(x, y + 1, 1); }
    if (!ok && r < 78) { const bq = BOSQUES[ruido(x, y, s + 4) % BOSQUES.length], e = r & 1 ? 1 : -1; bq.forEach(([p, i, j], n) => { if (n && !ok) return; const fez = poe(p, x + i * e, y + j); if (!n) ok = fez; }); }
    if (!ok && r < 88) { ok = poe('pedra-grande', x, y); if (ok) { poe('pedra', x + 2, y); poe('b', x - 1, y); poe('florada', x, y + 1); } }
    if (!ok) { ok = poe(bio.campo[vez++ % bio.campo.length], x, y); if (ok) { poe('b', x + 2, y); poe('florada', x + 1, y + 1); } }
    if (!ok) ok = poe('b', x, y);
    if (ok) postos.push([x, y]);
  }
  // 8) sobra de grama de um tile no meio de praça ou estrada (lugar de pessoa, item ou vaso): vira o chão em volta (só o desenho muda)
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if ('.,'.includes(g[y][x]) && g[y - 1][x] === ':' && g[y + 1][x] === ':' && g[y][x - 1] === ':' && g[y][x + 1] === ':') g[y][x] = ':';
  return pronta();
}
