/**
 * Céu do mapa: o tempo desenhado por cima da cena — chuva, garoa, neve, neblina, poeira, raios de sol e a sombra das
 * nuvens correndo no chão. Cada camada é uma `<img>` um pouco maior que a tela, montada UMA vez com um ladrilho que se
 * repete (`imagem`, pixel.ts); depois disso só o `transform` muda, então quem trabalha é a placa de vídeo (leve no celular).
 * Tudo em pixels inteiros, com borda pontilhada e sem desfoque. O que chove de verdade em batalha é assunto de `ZonaDef.clima`.
 */
import type { ClimaId, Periodo } from '../core/tipos';
import { TELA_W, TELA_H } from '../core/tipos';
import { jogo } from '../core/estado';
import { cosmetico } from '../core/rng';
import { type Pix, type Rgba, imagem, pixRespingo } from './pixel';

/** cor do pixel (x, y) do ladrilho, ou null para transparente */
type Pinta = (x: number, y: number) => Rgba | null;
interface Camada { el: HTMLImageElement; w: number; h: number; x: number; y: number; vx: number; vy: number; /** quanto acompanha o mapa: 1 = presa ao chão, 0 = presa à tela */ cx: number; cy: number; /** balanço lateral em px (neve) */ onda: number }
export interface ModoCeu { periodo: Periodo; /** neva em vez de garoar */ frio: boolean; /** fora de casa e de caverna */ aberto: boolean }

const MAT = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** pontilhado ordenado: o pixel acende quando `v` (0 a 1) passa do limiar daquela casa */
export const ponto = (x: number, y: number, v: number): boolean => v * 16 > MAT[(y & 3) * 4 + (x & 3)] + 0.5;
/** sorteio fixo por semente, de 0 a 1 */
const sorte = (n: number): number => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const volta = (v: number, n: number): number => ((v % n) + n) % n;

/** mancha feita de bolhas que se emenda nas bordas do ladrilho: 1 no miolo, 0 fora */
function bolhas(w: number, h: number, bs: [x: number, y: number, rx: number, ry: number][], semente: number): (x: number, y: number) => number {
  const passo = 16, nx = w / passo, ny = h / passo, g = Array.from({ length: nx * ny }, (_, i) => sorte(i + semente)), m = new Float32Array(w * h);
  const rugas = (x: number, y: number) => {
    const u = x / passo, v = y / passo, i = Math.floor(u), j = Math.floor(v), s = (t: number) => t * t * (3 - 2 * t), a = s(u - i), b = s(v - j), q = (p: number, r: number) => g[volta(r, ny) * nx + volta(p, nx)];
    return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b;
  };
  // cada bolha só mexe no retângulo dela
  for (const [bx, by, rx, ry] of bs) for (let dy = -ry; dy <= ry; dy++) for (let dx = -rx; dx <= rx; dx++) {
    const d = 1 - Math.sqrt((dx / rx) ** 2 + (dy / ry) ** 2), i = volta(by + dy, h) * w + volta(bx + dx, w); if (d > m[i]) m[i] = d;
  }
  return (x, y) => { const v = m[y * w + x]; return v <= 0 ? 0 : Math.min(1, Math.max(0, v * 1.5 + (rugas(x, y) - 0.5) * 0.55)); };
}
/** riscos ou flocos soltos: cada um ocupa os pixels dados em `forma`, com repetição nas bordas */
function soltos(w: number, h: number, n: number, semente: number, forma: (i: number) => [number, number, Rgba][]): Pinta {
  const m = new Map<number, Rgba>();
  for (let i = 0; i < n; i++) {
    // uma casa por gota, com desvio: espalha sem deixar buraco nem amontoar
    const col = Math.ceil(Math.sqrt((n * w) / h)), lin = Math.ceil(n / col), x0 = Math.floor(((i % col) + sorte(semente + i * 3)) * (w / col)), y0 = Math.floor((Math.floor(i / col) + sorte(semente + i * 3 + 1)) * (h / lin));
    for (const [dx, dy, c] of forma(i)) m.set(volta(y0 + dy, h) * w + volta(x0 + dx, w), c);
  }
  return (x, y) => m.get(y * w + x) ?? null;
}

const AZUL: Rgba = [168, 200, 236, 150], CLARO: Rgba = [226, 240, 255, 205], BRANCO: Rgba = [255, 255, 255, 225], NEVE: Rgba = [232, 242, 255, 190], AREIA: Rgba = [255, 244, 208, 215], PO: Rgba = [166, 112, 62, 120];
const SOMBRA: Rgba = [16, 22, 66, 42], VEU: Rgba = [236, 243, 248, 74], VEU2: Rgba = [226, 236, 244, 54], RAIO: Rgba = [255, 236, 150, 40], RAIO2: Rgba = [255, 246, 196, 30];

/** ladrilhos por nome: [largura, altura, fábrica]; a fábrica só roda quando o tempo aparece pela primeira vez */
export const LADRILHOS: Record<string, [w: number, h: number, () => Pinta]> = {
  nuvens: [512, 384, () => {
    const f = bolhas(512, 384, [[96, 84, 74, 34], [150, 96, 58, 26], [56, 104, 44, 22], [360, 60, 66, 28], [412, 74, 52, 24], [300, 236, 88, 38], [366, 252, 60, 30], [238, 256, 48, 22], [84, 300, 56, 26], [470, 330, 52, 22]], 11);
    return (x, y) => { const v = f(x, y); return v > 0.42 || (v > 0.16 && ponto(x, y, (v - 0.16) / 0.26)) ? SOMBRA : null; };
  }],
  raios: [480, TELA_H, () => {
    // feixes inclinados que nascem no alto e se desfazem antes do chão
    const fx = [[20, 26, 1], [88, 12, 0.7], [170, 40, 1], [262, 16, 0.8], [330, 30, 0.95], [420, 14, 0.7]];
    return (x, y) => {
      let u = x + y * 0.62; if (u >= 480) u -= 480;
      for (const [x0, l, forca] of fx) {
        const d = u < x0 ? u - x0 + 480 : u - x0; if (d >= l) continue;
        const borda = Math.min(1, Math.min(d + 1, l - d) / 4), v = borda * forca * Math.max(0, 1 - y / (TELA_H * 0.92));
        return v > 0.62 ? RAIO : ponto(x, y, v * 1.5) ? RAIO2 : null;
      }
      return null;
    };
  }],
  'chuva-longe': [128, 160, () => soltos(128, 160, 62, 3, () => [[1, 0, AZUL], [1, 1, AZUL], [0, 2, AZUL], [0, 3, AZUL]])],
  'chuva-perto': [160, 192, () => soltos(160, 192, 42, 71, () => [[2, 0, AZUL], [2, 1, CLARO], [1, 2, CLARO], [1, 3, CLARO], [0, 4, CLARO], [0, 5, BRANCO]])],
  'garoa-longe': [128, 128, () => soltos(128, 128, 40, 19, () => [[0, 0, AZUL], [0, 1, AZUL]])],
  'garoa-perto': [144, 160, () => soltos(144, 160, 26, 37, () => [[1, 0, AZUL], [0, 1, CLARO], [0, 2, CLARO]])],
  'neve-longe': [160, 160, () => soltos(160, 160, 84, 5, (i) => (i % 3 ? [[0, 0, NEVE]] : [[0, 0, NEVE], [1, 0, NEVE]]))],
  'neve-perto': [192, 192, () => soltos(192, 192, 52, 43, (i) => (i % 4 ? [[0, 0, BRANCO], [1, 0, BRANCO], [0, 1, BRANCO], [1, 1, NEVE]] : [[1, 0, BRANCO], [0, 1, BRANCO], [1, 1, BRANCO], [2, 1, BRANCO], [1, 2, BRANCO]]))],
  'neblina-alta': [512, 192, () => {
    const f = bolhas(512, 192, [[70, 40, 96, 13], [176, 48, 74, 10], [330, 26, 104, 12], [430, 38, 70, 10], [240, 118, 110, 14], [360, 128, 80, 11], [60, 150, 90, 12], [470, 104, 60, 9]], 23);
    return (x, y) => { const v = f(x, y); return v > 0.5 || (v > 0.14 && ponto(x, y, (v - 0.14) / 0.36)) ? VEU : null; };
  }],
  'neblina-baixa': [448, 256, () => {
    const f = bolhas(448, 256, [[100, 70, 120, 16], [300, 40, 90, 12], [220, 150, 130, 18], [390, 186, 90, 14], [40, 214, 100, 14]], 57);
    return (x, y) => { const v = f(x, y); return v > 0.5 || (v > 0.14 && ponto(x, y, (v - 0.14) / 0.36)) ? VEU2 : null; };
  }],
  'poeira-longe': [160, 128, () => soltos(160, 128, 46, 29, (i) => Array.from({ length: 3 + (i % 5) }, (_, k) => [k, k > 3 ? 1 : 0, PO] as [number, number, Rgba]))],
  'poeira-perto': [192, 160, () => soltos(192, 160, 30, 61, (i) => Array.from({ length: 5 + (i % 6) }, (_, k) => [k, k > 6 ? 2 : k > 3 ? 1 : 0, AREIA] as [number, number, Rgba]))],
};
interface Pronta { src: string; w: number; h: number; larg: number; alt: number }
const prontos = new Map<string, Pronta>();
/** o ladrilho repetido até cobrir a tela e mais uma volta inteira: basta empurrar a imagem para ele nunca acabar */
function ladrilho(nome: string, folga: number): Pronta {
  let p = prontos.get(nome); if (p) return p;
  const [w, h, fab] = LADRILHOS[nome], cor = fab(), cores: Rgba[] = [], um = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = cor(x, y); if (!c) continue; let k = cores.indexOf(c); if (k < 0) k = cores.push(c) - 1; um[y * w + x] = k + 1; }
  const larg = TELA_W + w + folga * 2, alt = TELA_H + h;
  p = { src: imagem(larg, alt, cores, (x, y) => um[(y % h) * w + (x % w)]), w, h, larg, alt }; prontos.set(nome, p);
  return p;
}

/** receita de cada tempo: véu de cor sobre a tela + camadas [ladrilho, vx, vy, cx, cy, onda] em px por quadro */
type Receita = { veu?: string; camadas: [nome: string, vx: number, vy: number, cx?: number, cy?: number, onda?: number][]; pingos?: number };
export function receita(c: ClimaId, m: ModoCeu): Receita {
  const noite = m.periodo === 'noite';
  if (c === 'chuva') return { veu: noite ? 'rgba(20,30,80,.2)' : 'rgba(34,48,98,.27)', camadas: [['chuva-longe', -1, 4.5, 0.8, 0.8], ['chuva-perto', -2, 7]], pingos: 16 };
  if (c === 'garoa') return m.frio
    ? { veu: noite ? undefined : 'rgba(104,136,204,.17)', camadas: [['neve-longe', 0.1, 0.45, 0.8, 0.8, 7], ['neve-perto', 0.2, 0.85, 1, 1, 11]] }
    : { veu: noite ? 'rgba(20,30,80,.12)' : 'rgba(52,68,112,.17)', camadas: [['garoa-longe', -0.5, 2.5, 0.8, 0.8], ['garoa-perto', -1, 3.5]], pingos: 6 };
  if (c === 'nevoa') return { veu: noite ? 'rgba(150,170,210,.08)' : 'rgba(226,236,244,.16)', camadas: [['neblina-baixa', -0.08, 0], ['neblina-alta', 0.14, 0]] };
  if (c === 'poeira') return { veu: noite ? 'rgba(120,84,50,.12)' : 'rgba(206,132,62,.2)', camadas: [['poeira-longe', 2.2, 0.2, 0.8, 0.8], ['poeira-perto', 3.8, 0.35]] };
  if (!m.aberto || noite) return { camadas: [] };
  if (c === 'sol') return { veu: m.periodo === 'tarde' ? 'rgba(255,170,80,.07)' : 'rgba(255,222,130,.09)', camadas: [['raios', 0.05, 0, 0.35, 0]] };
  return { camadas: [['nuvens', 0.12, 0.03]] };
}

export class Ceu {
  private camadas: Camada[] = [];
  private grupo?: HTMLElement; private chave = '';
  private pingos: { p: Pix; t: number }[] = [];
  private t = 0;
  /** `el` = camada presa à tela, acima do mapa; `chao` = camada dos sprites, onde os pingos batem */
  constructor(private el: HTMLElement, private chao: HTMLElement) {}

  /** troca o tempo; `suave` = as camadas novas entram aos poucos enquanto as velhas somem */
  definir(c: ClimaId, m: ModoCeu, suave: boolean) {
    const leve = jogo.opcoes?.qualidade === 'celular', chave = [c, m.periodo === 'noite', m.periodo === 'tarde', m.frio, m.aberto, leve].join('|');
    if (chave === this.chave) return;
    this.chave = chave;
    const velho = this.grupo, r = receita(c, m);
    if (velho) { if (suave) { velho.style.opacity = '0'; setTimeout(() => velho.remove(), 1700); } else velho.remove(); }
    const g = document.createElement('div'); g.className = 'ceu'; this.grupo = g; this.camadas = [];
    if (r.veu) { const v = document.createElement('div'); v.className = 'ceu-veu'; v.style.background = r.veu; g.append(v); }
    // no modo Celular fica só a camada da frente (a de trás é a que menos se nota)
    for (const [nome, vx, vy, cx = 1, cy = 1, onda = 0] of leve && r.camadas.length > 1 ? r.camadas.slice(1) : r.camadas) {
      const lad = ladrilho(nome, onda + 1), el = document.createElement('img');
      el.alt = ''; el.draggable = false; el.width = lad.larg; el.height = lad.alt; el.src = lad.src;
      g.append(el);
      this.camadas.push({ el, w: lad.w, h: lad.h, x: cosmetico() * lad.w, y: cy ? cosmetico() * lad.h : 0, vx, vy, cx, cy, onda });
    }
    if (suave && (r.veu || this.camadas.length)) { g.style.opacity = '0'; this.el.append(g); void g.offsetWidth; g.style.opacity = '1'; } else this.el.append(g);
    this.molhar(leve ? Math.ceil((r.pingos ?? 0) / 2) : r.pingos ?? 0);
  }
  /** pingos que estouram no chão: um punhado de peças que só muda de lugar */
  private molhar(n: number) {
    while (this.pingos.length > n) this.pingos.pop()!.p.remover();
    while (this.pingos.length < n) this.pingos.push({ p: pixRespingo(this.chao).ver(false), t: -this.pingos.length * 2 });
  }
  /** a zona trocou: a camada dos sprites foi esvaziada junto com os pingos */
  esquecer() { this.pingos = []; this.chave = ''; this.grupo?.remove(); this.grupo = undefined; this.camadas = []; }
  atualizar(camX: number, camY: number) {
    this.t++;
    for (const c of this.camadas) { c.x += c.vx; c.y += c.vy; }
    for (const g of this.pingos) {
      if (++g.t < 0) continue;
      const f = g.t % 11;
      if (f === 0) g.p.ver(true).pos(camX + Math.floor(cosmetico() * TELA_W), camY + Math.floor(cosmetico() * TELA_H), 1).quadro(0);
      else if (f === 5) g.p.quadro(1); else if (f === 9) g.p.ver(false);
    }
  }
  desenhar(camX: number, camY: number) {
    for (const c of this.camadas) {
      const o = c.onda ? Math.sin(this.t / 38) * c.onda : 0;
      const x = volta(Math.round(c.x + o - camX * c.cx), c.w) - c.w, y = c.cy || c.vy ? volta(Math.round(c.y - camY * c.cy), c.h) - c.h : 0;
      c.el.style.transform = `translate(${x}px,${y}px)`;
    }
  }
}
