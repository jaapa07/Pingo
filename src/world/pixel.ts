/**
 * Pixel art em DOM puro para os elementos dinâmicos do mapa (obstáculos de Amuleto, itens no chão,
 * canteiros, balões de emoção, respingos). Cada desenho é uma grade de caracteres escrita à mão,
 * renderizada como sombras de 1 px (sem arquivo de imagem). Posição sempre em px nativos inteiros.
 */
export class Pix {
  el = document.createElement('div');
  private qs: HTMLElement[] = [];
  w: number; h: number;
  constructor(quadros: string[][], pal: Record<string, string>, pai?: HTMLElement) {
    this.w = quadros[0][0].length; this.h = quadros[0].length;
    this.el.className = 'pix';
    this.el.style.width = this.w + 'px'; this.el.style.height = this.h + 'px';
    for (const linhas of quadros) {
      const q = document.createElement('i');
      const s: string[] = [];
      linhas.forEach((l, y) => { for (let x = 0; x < l.length; x++) { const c = pal[l[x]]; if (c) s.push(`${x + 1}px ${y + 1}px 0 0 ${c}`); } });
      q.style.boxShadow = s.join(',');
      this.qs.push(q); this.el.append(q);
    }
    this.quadro(0);
    pai?.append(this.el);
  }
  quadro(i: number): this { this.qs.forEach((q, k) => (q.style.display = k === i % this.qs.length ? '' : 'none')); return this; }
  pos(x: number, y: number, z?: number): this { this.el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`; if (z !== undefined) this.el.style.zIndex = String(Math.round(z)); return this; }
  ver(b: boolean): this { this.el.style.display = b ? '' : 'none'; return this; }
  remover() { this.el.remove(); }
}

const VERDE = { k: '#1d3a1a', g: '#3f8f3a', G: '#6fc24a' };
const PEDRA = { k: '#2b2a33', s: '#5b5a6b', c: '#8d8c9c', l: '#c3c2cf' };
const RACHA = { k: '#3a2a22', s: '#7a5a44', c: '#a8825f', l: '#d4b48c' };
const CUIA = { k: '#3b2413', m: '#b5772f', l: '#e3b055', p: '#f2e3a1' };
const HORTA = { k: '#3b2413', t: '#7a4e2a', T: '#9a6a3a', g: '#2f7d32', G: '#6fc24a', r: '#d8423a', y: '#f2c63a' };

const CIPO = ['..k..kk....k..k.', '.kgk.kGk..kgkkgk', '.kgkkgGk..kgkkGk', '..kgGgk..kgGkgk.', '..kgGk..kgGgkk..', '.kgGgk..kgGk.kk.', '.kgGk.kkkgGkkgGk', 'kgGgkkgGkkgkkgGk', 'kgGkkgGgk.kgkgk.', 'kgGkkgGk.kgGkgk.', '.kgGkgGk.kgGgGk.', '.kgGgGgk..kgGgk.', '..kgGgk..kkgGk..', '..kgGkkkkgGgGk..', '.kgGgGGgGgGkgGk.', '..kkkkkkkkk.kk..'];
const PEDREGULHO = ['................', '....kkkkkkk.....', '..kkcccclllkk...', '.kccccclllllck..', '.kcccccclllcck..', 'kccccccccccccsk.', 'kcccccccccccssk.', 'kccccccccccsssk.', 'kccsccccccssssk.', 'kcssccccsssssskk', 'kssscccsssssssk.', '.kssssssssssssk.', '.kkssssssssskk..', '...kkkkkkkkk....', '................', '................'];
const ROCHA = ['................', '.....kkkkkk.....', '...kkclllllkk...', '..kcccllkllcck..', '.kccccckllcccck.', '.kcccckkccccsck.', 'kcccckccckccssk.', 'kccckkccckkcssk.', 'kcckccccccksssk.', 'kckkccsccckkssk.', 'kcccccscssskssk.', '.kcsssskssssssk.', '.kkssskkssssskk.', '...kkkkkkkkkk...', '................', '................'];
const ITEM = ['................', '................', '................', '................', '......kkkk......', '....kkppppkk....', '...kpllppllpk...', '...kmlllllmmk...', '..kmmllllmmmmk..', '..kmmmmmmmmmmk..', '..kmpmpmpmpmmk..', '...kmmmmmmmmk...', '...kkmmmmmmkk...', '.....kkkkkk.....', '................', '................'];
const TERRA = ['.kkkkkkkkkkkkkk.', 'kTTtTTTtTTTtTTTk', 'ktTTTtTTTtTTTtTk', 'kTTtTTTtTTTtTTtk', 'kttttttttttttttk', '.kkkkkkkkkkkkkk.'];
const V = '................';
const canteiro = (topo: string[]) => [...Array.from({ length: 10 - topo.length }, () => V), ...topo, ...TERRA];
const CANTEIRO = [
  canteiro([]),
  canteiro(['.......G........', '......gGg.......', '.......g........']),
  canteiro(['......G.G.......', '.....GgGgG......', '....GgggggG.....', '.....gGgGg......', '......ggg.......', '.......k........']),
  canteiro(['.....kkkkk......', '...kkGGgGGkk....', '..kGgrGGgGgGk...', '..kgGGgGrGGgk...', '.kGgGrgGGgrGGk..', '.kgGGgGgGGgGgk..', '..kGrGgGrGgGk...', '...kkgGgGgkk....', '.....kkmkk......', '.......k........']),
];
const GRAMA = [['..G....G.....G..', '.GgG..GgG...GgG.', 'GgggGGgggG.GgggG', 'gggggggggggggggg', 'gkggkgggkggkgggk', 'gggggggggggggggg'], ['.G....G.....G...', 'GgG..GgG...GgG..', 'gggGGgggG.GgggGG', 'gggggggggggggggg', 'ggkggkgggkggkggg', 'gggggggggggggggg']];
const RESPINGO = [['.....', '.w.w.', '..w..'], ['w...w', '.....', '.....']];
const BRILHO = [['..y..', '..y..', 'yywyy', '..y..', '..y..'], ['.....', '..y..', '.ywy.', '..y..', '.....']];
const FOLHA = [['Gg', 'g.'], ['.g', 'gG']];
const BOLHA = [['.ww.', 'w..w', 'w..w', '.ww.'], ['....', '.ww.', '.ww.', '....']];
const POEIRA = [['.cc.', 'cccc', '.cc.'], ['c..c', '....', 'c..c']];
const PESSOA = ['....kkkk....', '...khhhhk...', '..khhhhhhk..', '..khsssshk..', '..kssssssk..', '..kskssksk..', '..kssssssk..', '...kssssk...', '..kkcccckk..', '.kcccccccck.', '.kcccccccck.', 'kskccccccksk', 'kskccccccksk', '.kkcccccckk.', '..kcccccck..', '..kcckkcck..', '..kcck.kcck.', '..kbbk.kbbk.', '..kbbk.kbbk.', '...kk...kk..'];
const BICHO = ['............', '..kk....kk..', '.kcck..kcck.', '.kcckkkkcck.', '.kcccccccck.', 'kccwkcckwcck', 'kccckcckccck', 'kcccssssccck', '.kcccccccck.', '.kcccccccck.', '..kcckkcck..', '...kk..kk...'];

const SIMBOLOS: Record<string, string[]> = {
  '!': ['..rrr..', '..rrr..', '..rrr..', '..rrr..', '...r...', '.......', '..rrr..'],
  '?': ['.bbbbb.', 'bb...bb', '....bb.', '...bb..', '...bb..', '.......', '...bb..'],
  coracao: ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
  zzz: ['bbbb...', '..b....', '.b..bbb', 'bbbb..b', '.....b.', '....bbb', '.......'],
  raiva: ['.r...r.', '.rr.rr.', '.......', 'rr...rr', '.......', '.rr.rr.', '.r...r.'],
  nota: ['...ggg.', '...g.g.', '...g.g.', '...g.g.', '.ggg.gg', '.ggg.gg', '.......'],
  '...': ['.......', '.......', '.......', '.......', '.......', 'b..b..b', '.......'],
};
const BALAO = { k: '#2a1a0e', w: '#fff8e6', r: '#d8423a', b: '#2f5fb3', g: '#2f8f4a' };
export type Emote = '!' | '?' | 'coracao' | 'zzz' | 'raiva' | 'nota' | '...';
export function pixEmote(tipo: string, pai: HTMLElement): Pix {
  const s = SIMBOLOS[tipo] ?? SIMBOLOS['!'];
  const linhas = ['.kkkkkkkkk.', 'kwwwwwwwwwk', ...s.map((l) => 'kw' + l.replace(/\./g, 'w') + 'wk'), 'kwwwwwwwwwk', '.kkkkwkkkk.', '.....k.....'];
  return new Pix([linhas], BALAO, pai);
}
export type TileVivo = 'c' | 'p' | 'r';
export const pixObstaculo = (c: TileVivo, pai: HTMLElement) => (c === 'c' ? new Pix([CIPO], VERDE, pai) : c === 'p' ? new Pix([PEDREGULHO], PEDRA, pai) : new Pix([ROCHA], RACHA, pai));
export const pixItem = (pai: HTMLElement) => new Pix([ITEM], CUIA, pai);
export const pixCanteiro = (pai: HTMLElement) => new Pix(CANTEIRO, { ...HORTA, m: '#7a4e2a' }, pai);
/** só as plantas (o canteiro de terra já vem pintado no bake) */
export const pixPlanta = (pai: HTMLElement) => new Pix(CANTEIRO.map((q) => q.map((l, y) => (y >= 10 ? V : l))), { ...HORTA, m: '#7a4e2a' }, pai);
export const pixGrama = (pai: HTMLElement) => new Pix(GRAMA, { k: '#1d4a22', g: '#2f7d32', G: '#58b04a' }, pai);
export const pixRespingo = (pai: HTMLElement) => new Pix(RESPINGO, { w: '#d6ecff' }, pai);
export const pixBrilho = (pai: HTMLElement) => new Pix(BRILHO, { y: '#ffe066', w: '#ffffff' }, pai);
export const pixFolha = (pai: HTMLElement) => new Pix(FOLHA, { g: '#2f7d32', G: '#7fd15a' }, pai);
export const pixBolha = (pai: HTMLElement) => new Pix(BOLHA, { w: '#cfeaff' }, pai);
export const pixPoeira = (pai: HTMLElement) => new Pix(POEIRA, { c: '#d9c8a3' }, pai);
/** boneco de reserva para modelos que ainda não estão no atlas (cor derivada do id) */
export function pixBoneco(id: string, pai: HTMLElement): Pix {
  let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const cor = `hsl(${h % 360} 62% 52%)`, cabelo = `hsl(${(h >> 8) % 360} 40% 26%)`;
  return id.startsWith('c:') ? new Pix([BICHO], { k: '#2a1a0e', c: cor, s: '#f4d7b0', w: '#ffffff' }, pai) : new Pix([PESSOA], { k: '#2a1a0e', h: cabelo, s: '#f0c8a0', c: cor, b: '#4a3524' }, pai);
}

/* ------------------------------ padrões repetidos (clima, máscara) ------------------------------ */
export type Ret = [x: number, y: number, w: number, h: number, cor: string, op?: number];
/** imagem de fundo CSS com retângulos de pixel (SVG inline com bordas duras) */
export function padrao(w: number, h: number, rs: Ret[]): string {
  const corpo = rs.map(([x, y, a, b, c, o]) => `<rect x='${x}' y='${y}' width='${a}' height='${b}' fill='${c}'${o !== undefined ? ` fill-opacity='${o}'` : ''}/>`).join('');
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' shape-rendering='crispEdges'>${corpo}</svg>`)}")`;
}

/* ------------------------------ imagem grande feita em código ------------------------------ */
export type Rgba = readonly [r: number, g: number, b: number, a: number];
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
/**
 * PNG de paleta montado na hora, para as camadas que passam de alguns pixels (tempo e escuridão). `indice` diz a cor de cada
 * pixel: 0 = transparente, 1 = `cores[0]`… Devolve um `data:` para `<img>` ou máscara CSS; quem estica e move é o navegador.
 */
export function imagem(w: number, h: number, cores: readonly Rgba[], indice: (x: number, y: number) => number): string {
  const n = cores.length + 1, bits = n <= 2 ? 1 : n <= 4 ? 2 : n <= 16 ? 4 : 8, por = 8 / bits, linha = Math.ceil(w / por) + 1, cru = new Uint8Array(linha * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = indice(x, y); if (i) cru[y * linha + 1 + ((x / por) | 0)] |= i << (8 - bits - (x % por) * bits); }
  const blocos = Math.ceil(cru.length / 65535), z = new Uint8Array(cru.length + blocos * 5 + 6), dv = new DataView(z.buffer);
  z[0] = 0x78; z[1] = 1; let o = 2, a = 1, b = 0;
  // sem compressão: a imagem só existe na memória, e assim nem o celular sente
  for (let i = 0; i < cru.length; i += 65535) { const t = cru.subarray(i, i + 65535); z[o] = i + 65535 >= cru.length ? 1 : 0; dv.setUint16(o + 1, t.length, true); dv.setUint16(o + 3, ~t.length & 65535, true); z.set(t, o + 5); o += 5 + t.length; }
  for (let i = 0; i < cru.length;) { const f = Math.min(i + 3800, cru.length); for (; i < f; i++) { a += cru[i]; b += a; } a %= 65521; b %= 65521; }
  dv.setUint32(o, ((b << 16) | a) >>> 0);
  const pedaco = (tipo: string, d: Uint8Array) => {
    const p = new Uint8Array(d.length + 12), v = new DataView(p.buffer); v.setUint32(0, d.length); for (let i = 0; i < 4; i++) p[4 + i] = tipo.charCodeAt(i); p.set(d, 8);
    let c = 0xffffffff; for (let i = 4; i < d.length + 8; i++) c = CRC[(c ^ p[i]) & 255] ^ (c >>> 8);
    v.setUint32(d.length + 8, (c ^ 0xffffffff) >>> 0); return p;
  };
  const cab = new Uint8Array(13), cv = new DataView(cab.buffer); cv.setUint32(0, w); cv.setUint32(4, h); cab[8] = bits; cab[9] = 3;
  const partes = [Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10), pedaco('IHDR', cab), pedaco('PLTE', Uint8Array.from([0, 0, 0, ...cores.flatMap((c) => c.slice(0, 3))])), pedaco('tRNS', Uint8Array.from([0, ...cores.map((c) => c[3])])), pedaco('IDAT', z), pedaco('IEND', new Uint8Array(0))];
  let bin = ''; for (const p of partes) for (let i = 0; i < p.length; i += 8192) bin += String.fromCharCode(...p.subarray(i, i + 8192));
  return 'data:image/png;base64,' + btoa(bin);
}

let estiloOk = false;
export function injetarEstilo() {
  if (estiloOk) return; estiloOk = true;
  const s = document.createElement('style');
  s.dataset.dono = 'mundo';
  s.textContent = `
.mundo{position:absolute;left:0;top:0;width:320px;height:180px;overflow:hidden;background:#000;image-rendering:pixelated}
.mundo .cam,.mundo .cam>div,.mundo .conj{position:absolute;left:0;top:0}
.mundo .cam{will-change:transform}
.mundo .baixo{z-index:0}.mundo .sprites{z-index:1}.mundo .alto{z-index:2;pointer-events:none}.mundo .ar{z-index:3;pointer-events:none}
.mundo .conj{transition:opacity 1s linear}
.mundo .spr,.mundo .pix,.mundo .chunk,.mundo .dbg{position:absolute;left:0;top:0;image-rendering:pixelated;background-repeat:no-repeat}
.mundo .pix>i{position:absolute;left:-1px;top:-1px;width:1px;height:1px}
.mundo .clima,.mundo .escuro,.mundo .sobre{position:absolute;left:0;top:0;width:320px;height:180px;pointer-events:none;image-rendering:pixelated}
.mundo .ceu,.mundo .ceu-veu{position:absolute;left:0;top:0;width:320px;height:180px}
.mundo .ceu{overflow:hidden;transition:opacity 1.6s linear}
.mundo .ceu img,.mundo .olho,.mundo .olho *{position:absolute;left:0;top:0;max-width:none;image-rendering:pixelated;will-change:transform}
.mundo .escuro{overflow:hidden}
.mundo .olho{overflow:hidden;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}
.mundo .dbg-t{position:absolute;width:16px;height:16px;box-sizing:border-box}
.mundo .conj.per-manha .dbg{filter:brightness(1.05) sepia(.25)}
.mundo .conj.per-tarde .dbg{filter:brightness(.92) sepia(.45) saturate(1.3)}
.mundo .conj.per-noite .dbg{filter:brightness(.5) saturate(.8) hue-rotate(20deg)}
.mundo .flash{position:absolute;left:0;top:0;width:320px;height:180px;background:#fff;pointer-events:none;display:none}`;
  document.head.append(s);
}
