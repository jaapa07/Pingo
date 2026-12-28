/**
 * Desenhos da vida miúda do mapa (src/world/vida.ts): grades de pixel escritas à mão, sempre olhando para a DIREITA.
 * Cada letra é uma cor da paleta do bicho; `lados()` acrescenta os quadros espelhados (olhando para a esquerda).
 */
export type Grade = string[];
export type Paleta = Record<string, string>;
const espelho = (g: Grade): Grade => g.map((l) => [...l].reverse().join(''));
/** quadros 0..n-1 olham para a direita e n..2n-1 para a esquerda */
export const lados = (qs: Grade[]): Grade[] => [...qs, ...qs.map(espelho)];

/* ------------------------------ asas pequenas ------------------------------ */
/** 0 asas abertas · 1 asas fechadas */
export const BORBOLETA: Grade[] = [
  ['a...a', 'abkba', '.bkb.', 'c...c'],
  ['..a..', '..ka.', '..kb.', '..c..'],
];
export const CORES_BORBOLETA: Record<string, Paleta> = {
  amarela: { a: '#ffe75a', b: '#f7b52c', c: '#d98016', k: '#3a2616' },
  azul: { a: '#6fd0ff', b: '#2f86f0', c: '#1b4fb8', k: '#14204a' },
  laranja: { a: '#ffab45', b: '#ef6a22', c: '#b13c14', k: '#3a1a10' },
  branca: { a: '#ffffff', b: '#dfe9f7', c: '#a9b9d6', k: '#40485e' },
  roxa: { a: '#dc9bff', b: '#a34fe0', c: '#6a25a8', k: '#2a1244' },
};
/** 0 e 1: as quatro asas batendo */
export const LIBELULA: Grade[] = lados([
  ['.w..w...', '..ww....', 'bababakk', '..ww....', '.w..w...'],
  ['........', '.wwww...', 'bababakk', '.wwww...', '........'],
]);
export const CORES_LIBELULA: Paleta[] = [{ a: '#ff5a4a', b: '#c02a2a', k: '#4a1014', w: '#e8f6ffcc' }, { a: '#4fe0d0', b: '#1f9aa8', k: '#0f3a4a', w: '#e8f6ffcc' }];

/* ------------------------------ passarinhos ------------------------------ */
/** 0 parado · 1 bicando · 2 asas no alto · 3 asas embaixo · 4 cabeça para trás */
export const PASSARINHO: Grade[] = lados([
  ['.........', '.....ccc.', '....cckcb', '.dd.cccc.', 'ddddcccl.', '.dddclll.', '...clll..', '....k.k..'],
  ['.........', '.........', '.dd......', 'dddddccc.', '.ddddcckc', '..ccllccb', '...lll..b', '....k.k..'],
  ['..dd.....', '..ddd....', '...ddd...', '..dddccc.', 'cccccccck', '.cclllccb', '....ll...', '.........'],
  ['.........', '.........', '.....ccc.', '.cccccckc', 'cccddcccb', '..dddll..', '..ddd....', '..dd.....'],
  ['.........', '....ccc..', '...bckcc.', '.dd.cccc.', 'ddddcccl.', '.dddclll.', '...clll..', '....k.k..'],
]);
export const CORES_PASSARINHO: Record<string, Paleta> = {
  rolinha: { c: '#c79a86', d: '#8f6252', l: '#ecd0bb', k: '#33242c', b: '#4d3b42' },
  sabia: { c: '#8a6a4c', d: '#5e4330', l: '#e8833a', k: '#2a1c18', b: '#f0b83c' },
  gaivota: { c: '#ffffff', d: '#93a2b8', l: '#f1f5fb', k: '#2c3244', b: '#f59a28' },
  queroquero: { c: '#9a9aa6', d: '#6a5f58', l: '#f4f4f4', k: '#1f1f2a', b: '#e2483c' },
  pombo: { c: '#98a1ba', d: '#666f8c', l: '#c8cfdf', k: '#2c3046', b: '#e8a7a0' },
  canario: { c: '#ffe04a', d: '#c79a1c', l: '#fff2a0', k: '#4a3410', b: '#c0702a' },
  ticotico: { c: '#b08a62', d: '#6f4f38', l: '#efe6d6', k: '#2c1f1a', b: '#7a6a5a' },
};
/** quem está no ar visto de longe — 0 asas no alto · 1 asas abertas · 2 asas embaixo */
export const EM_VOO: Grade[] = lados([
  ['..a......', '..aa.....', '..aaa....', 'rrccccch.', '...ll..b.', '.........'],
  ['.........', '...aaa...', 'rrccccch.', '..aaal.b.', '.........', '.........'],
  ['.........', '.........', 'rrccccch.', '..aaal.b.', '..aa.....', '..a......'],
]);
export const CORES_VOO: Record<string, Paleta> = {
  gaivota: { a: '#aab8cc', c: '#ffffff', l: '#ffffff', r: '#dfe6f0', h: '#ffffff', b: '#f59a28' },
  maritaca: { a: '#2f9a3a', c: '#53c64a', l: '#a6e05a', r: '#1f7a3a', h: '#e05038', b: '#f4e6c0' },
  arara: { a: '#2460d8', c: '#3f8cf4', l: '#ffd23c', r: '#1b3fa8', h: '#3f8cf4', b: '#2a2436' },
  garca: { a: '#dfe8f4', c: '#ffffff', l: '#ffffff', r: '#ffffff', h: '#ffffff', b: '#f0b030' },
  andorinha: { a: '#2c3f78', c: '#3b549c', l: '#f0f0f4', r: '#22305c', h: '#3b549c', b: '#22305c' },
  urubu: { a: '#2a2632', c: '#3a3442', l: '#4c4454', r: '#2a2632', h: '#8a4a48', b: '#d8c0a8' },
  guara: { a: '#c42c30', c: '#f0564a', l: '#f88a70', r: '#c42c30', h: '#f0564a', b: '#5a2a2a' },
};
/** ave de rapina planando, vista de cima: 0 e 1 mudam só a ponta das asas */
export const PLANANDO: Grade[] = [
  ['a...........a', 'aaa.......aaa', '.aaaa.h.aaaa.', '..aaaccaaaa..', '....accca....', '.....ccc.....', '.....rrr.....', '....r.r.r....'],
  ['.............', 'aaa.......aaa', 'aaaaa.h.aaaaa', '..aaaccaaaa..', '....accca....', '.....ccc.....', '.....rrr.....', '....r.r.r....'],
];
export const CORES_PLANANDO: Record<string, Paleta> = {
  gaviao: { a: '#7a4c2e', c: '#a06a40', h: '#e8d8b8', r: '#c89a68' },
  urubu: { a: '#2a2632', c: '#3a3442', h: '#a85a50', r: '#4c4454' },
  condor: { a: '#30303e', c: '#454556', h: '#f0e8e0', r: '#5a5a6e' },
};
/** 0 asas no alto · 1 asas embaixo */
export const MORCEGO: Grade[] = [
  ['a.......a', 'aa.k.k.aa', '.aaaccaaa', '...cyyc..', '....cc...'],
  ['...k.k...', '..accca..', 'aaacyycaa', 'a.a.cc.aa', '.........'],
];
export const COR_MORCEGO: Paleta = { a: '#5a4a78', c: '#7a68a0', k: '#40345a', y: '#ffd860' };

/* ------------------------------ bichos do chão e da água ------------------------------ */
/** 0 e 1 andando de lado · 2 e 3 sumindo na areia */
export const CARANGUEJO: Grade[] = [
  ['r.......r', 'rr.k.k.rr', '.r.rrr.r.', '.rrRRRrr.', '..rrrrr..', '.r.r.r.r.'],
  ['.........', 'rr.k.k.rr', 'rr.rrr.rr', '.rrRRRrr.', '..rrrrr..', 'r.r...r.r'],
  ['.........', '.........', '.r.k.k.r.', 'rr.rrr.rr', '.rrRRRrr.', '..sssss..'],
  ['.........', '.........', '.........', '...k.k...', '..ssrss..', '.sssssss.'],
];
export const COR_CARANGUEJO: Paleta = { r: '#e2503a', R: '#ff8a5a', k: '#2a1a24', s: '#c9a866' };
/** 0 e 1 correndo · 2 parado de cabeça erguida */
export const CALANGO: Grade[] = lados([
  ['..........', '..l..l....', 'ddggGggGgk', '....l..l..'],
  ['..........', '...l...l..', 'ddgGggGggk', '..l...l...'],
  ['.........g', '..l....lgk', 'ddggGggGg.', '..l....l..'],
]);
export const COR_CALANGO: Paleta = { g: '#7fae3c', G: '#d6c24a', d: '#8a6a34', l: '#5a7a2c', k: '#22301a' };
/** 0 subindo · 1 no alto do pulo · 2 mergulhando */
export const PEIXE: Grade[] = lados([
  ['.....aak', '....aall', '.b.aall.', 'bb.al...', '.bb.....', '........'],
  ['........', '..aaaa..', 'b.aaaaak', 'bballlll', 'b..ll...', '........'],
  ['.bb.....', 'bb.aa...', '.b.aaa..', '....aaal', '.....aak', '........'],
]);
export const CORES_PEIXE: Paleta[] = [{ a: '#6f9fd8', b: '#3f6fb0', l: '#e6f2ff', k: '#1c2c4a' }, { a: '#f0a040', b: '#c8642a', l: '#ffe2a0', k: '#3a2014' }, { a: '#8ab86a', b: '#4f8048', l: '#eaf6c8', k: '#1e3020' }];
/** dorso de boto-cor-de-rosa: 0 aponta · 1 arqueado · 2 cauda */
export const BOTO: Grade[] = lados([
  ['..............', '..............', '........ppp...', '......ppPPPkpp', '....wwwwwwwwww'],
  ['......pp......', '.....ppPpp....', '...ppPPPPPpp..', '..ppPPPPPPPpp.', 'wwwwwwwwwwwwww'],
  ['.pp...........', '..ppp.........', '...pPp........', '....pPp.......', 'wwwwwwww......'],
]);
export const COR_BOTO: Paleta = { p: '#e07a98', P: '#f8a8bc', k: '#5a2438', w: '#ffffffb0' };
/** peixinhos de cardume, bem miúdos */
export const PEIXINHO: Grade[] = lados([['.a.aa.', 'aaaaak', '.a.ll.'], ['...aa.', 'aaaaak', '...ll.']]);
export const CORES_CARDUME: Paleta[] = [{ a: '#ffd23c', l: '#fff0a8', k: '#2a2436' }, { a: '#4fd8f0', l: '#d8fbff', k: '#143048' }, { a: '#ff7a5a', l: '#ffd0b0', k: '#3a1420' }];

/* ------------------------------ miudezas do ar ------------------------------ */
/** 0 e 1: a pétala vira enquanto cai */
export const PETALA: Grade[] = [['ab', '.a'], ['a.', 'ba'], ['.a', 'ab']];
export const FOLHINHA: Grade[] = [['.aa', 'ab.'], ['aa.', '.ba'], ['.a.', '.ab', '.b.'].slice(0, 2)];
/** 0 apagado · 1 fraco · 2 aceso */
export const VAGALUME: Grade[] = [['.....', '.....', '.....', '.....', '.....'], ['.....', '..g..', '.gyg.', '..g..', '.....'], ['..h..', '.gyg.', 'hywyh', '.gyg.', '..h..']];
export const COR_VAGALUME: Paleta = { w: '#ffffe0', y: '#e8ff7a', g: '#a8e84cb0', h: '#8ad83c50' };
export const BRASA: Grade[] = [['y', 'o'], ['o', 'r'], ['r', '.']];
export const COR_BRASA: Paleta = { y: '#ffe890', o: '#ff9a34', r: '#d8401c' };
export const GOTA: Grade[] = [['b', 'w'], ['b', 'w']];
/** sombra no chão de quem está no ar, por largura */
export const SOMBRAS: Record<'p' | 'm' | 'g', Grade> = { p: ['sss'], m: ['.sss.', 'sssss'], g: ['..sssss..', 'sssssssss', '..sssss..'] };
export const COR_SOMBRA: Paleta = { s: '#10184a52' };
