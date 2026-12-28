/**
 * Escuridão das cavernas e neblina fechada da serra. O breu fica preso ao mapa e já vem furado pelas luzes da própria zona —
 * lava, braseiro, cristal, cogumelo aceso —, em duas fases que se alternam (a luz respira). Ele aparece por dentro de uma
 * janela que anda com o jogador e tem o buraco dele recortado no meio (máscara CSS). As imagens são montadas uma vez, ao
 * entrar na zona; depois só muda o `transform`.
 */
import type { ZonaDef } from '../core/tipos';
import { TILE, TELA_W, TELA_H } from '../core/tipos';
import { imagem } from './pixel';

/** alcance da luz de cada objeto (px) e a altura do foco acima do pé dele */
const LUZES: Record<string, [raio: number, sobe: number]> = {
  braseiro: [46, 22], fogueira: [52, 6], poste: [44, 34], altar: [44, 26], cristal: [30, 10], 'poco-lava': [52, 10], fornalha: [54, 14], basalto: [20, 14], brasas: [13, 4], 'cogumelo-luz': [30, 5],
};
/** quanto se vê a cada distância (fração do raio): tudo, 3 de 4 pontos, metade, 1 de 4 */
const visivel = (d: number, x: number, y: number): boolean => d < 0.5 || (d < 0.67 && !(x % 2 === 0 && y % 2 === 0)) || (d < 0.83 && (x + y) % 2 === 1) || (d < 1 && x % 2 === 1 && y % 2 === 1);
/** máscara com o buraco do jogador bem no meio: opaca em volta e aberta dentro do raio (o dobro da tela cobre qualquer posição) */
const furos = new Map<number, Promise<string>>();
function furo(raio: number): Promise<string> {
  let p = furos.get(raio); if (p) return p;
  const B = 8, x0 = TELA_W - raio, y0 = TELA_H - raio, meio = (v: number) => (Math.floor(v / B) + 0.5) * B - raio;
  const src = imagem(TELA_W * 2, TELA_H * 2, [[0, 0, 0, 255]], (x, y) => { const i = x - x0, j = y - y0; return i >= 0 && j >= 0 && i < raio * 2 && j < raio * 2 && visivel(Math.hypot(meio(i), meio(j)) / raio, i, j) ? 0 : 1; });
  const im = new Image(); im.src = src;
  furos.set(raio, (p = im.decode().then(() => src, () => src)));
  return p;
}

export class Trevas {
  readonly el = document.createElement('div');
  raio = 0; cor = '#0b0914';
  /** o breu da zona com os furos das luzes, uma imagem por fase (vazio = zona sem luz própria: cor lisa) */
  private fases: HTMLImageElement[] = [];
  /** sobra da imagem em volta do mapa: cobre o tremor de tela e a zona menor que a tela */
  private mx = 8; private my = 8;
  private t = 0; private ultimo = '';
  constructor() { this.el.className = 'olho'; this.el.style.cssText = `width:${TELA_W * 2}px;height:${TELA_H * 2}px;display:none`; }

  /** luzes próprias da zona escura; chamado ao montar a zona */
  acender(z: ZonaDef) {
    this.fases = []; this.ultimo = '';
    if (z.escuro) this.furar(z);
    this.el.replaceChildren(...this.fases); this.fundo();
  }
  private fundo() { this.el.style.backgroundColor = this.fases.length ? '' : this.cor; }
  private furar(z: ZonaDef) {
    const L = z.mapaChars[0].length, A = z.mapaChars.length, W = L * TILE, H = A * TILE, lava = new Set<number>(), focos: [number, number, number][] = [];
    for (const o of z.objetos ?? []) {
      if (o.o === 'lava') lava.add(o.y * L + o.x);
      const l = LUZES[o.o]; if (l) focos.push([o.x * TILE + (o.o === 'fornalha' || o.o === 'poco-lava' || o.o === 'altar' ? 24 : o.o === 'basalto' ? 16 : 8), (o.y + 1) * TILE - l[1], l[0]]);
    }
    if (!lava.size && !focos.length) return;
    // distância de cada casinha de 4 px até a lava mais próxima (varredura de ida e volta)
    const c = 4, nx = W / c, ny = H / c, dist = new Float32Array(nx * ny).fill(1e6);
    if (lava.size) {
      for (const k of lava) { const x = (k % L) * (TILE / c), y = Math.floor(k / L) * (TILE / c); for (let j = 0; j < TILE / c; j++) for (let i = 0; i < TILE / c; i++) dist[(y + j) * nx + x + i] = 0; }
      const ver = (i: number, x: number, y: number, v: number) => { if (x >= 0 && y >= 0 && x < nx && y < ny) dist[i] = Math.min(dist[i], dist[y * nx + x] + v); };
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const i = y * nx + x; ver(i, x - 1, y, 1); ver(i, x, y - 1, 1); ver(i, x - 1, y - 1, 1.41); ver(i, x + 1, y - 1, 1.41); }
      for (let y = ny - 1; y >= 0; y--) for (let x = nx - 1; x >= 0; x--) { const i = y * nx + x; ver(i, x + 1, y, 1); ver(i, x, y + 1, 1); ver(i, x + 1, y + 1, 1.41); ver(i, x - 1, y + 1, 1.41); }
    }
    this.mx = Math.max(0, Math.ceil((TELA_W - W) / 2)) + 8; this.my = Math.max(0, Math.ceil((TELA_H - H) / 2)) + 8;
    const { mx, my } = this, aberto = new Uint8Array(W * H);
    for (const fase of [0, 1]) {
      const alcance = 27 + fase * 4; aberto.fill(0);
      if (lava.size) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (visivel((dist[(y >> 2) * nx + (x >> 2)] * c) / alcance, x, y)) aberto[y * W + x] = 1;
      for (const [fx, fy, r0] of focos) {
        const r = r0 + fase * 3;
        for (let y = Math.max(0, fy - r); y < Math.min(H, fy + r); y++) for (let x = Math.max(0, fx - r); x < Math.min(W, fx + r); x++) if (visivel(Math.hypot((x & ~3) + 2 - fx, (y & ~3) + 2 - fy) / r, x, y)) aberto[y * W + x] = 1;
      }
      const im = document.createElement('img'); im.alt = ''; im.draggable = false; im.width = W + mx * 2; im.height = H + my * 2;
      im.src = imagem(W + mx * 2, H + my * 2, [[11, 9, 20, 255]], (x, y) => (x >= mx && y >= my && x < W + mx && y < H + my && aberto[(y - my) * W + x - mx] ? 0 : 1));
      this.fases.push(im);
    }
  }
  /** raio do que o jogador enxerga; 0 = sem escuridão */
  definir(raio: number, cor = '#0b0914') {
    if (raio === this.raio && cor === this.cor) return;
    this.raio = raio; this.cor = cor; this.fundo();
    if (!raio) { this.el.style.display = 'none'; return; }
    // a máscara nova só entra depois de pronta: sem ela o navegador mostraria o mapa inteiro aceso por um instante
    void furo(raio).then((src) => {
      if (this.raio !== raio) return;
      for (const p of ['-webkit-mask-image', 'mask-image']) this.el.style.setProperty(p, `url(${src})`);
      this.el.style.display = '';
    });
  }
  /** (sx, sy) = jogador na tela */
  desenhar(sx: number, sy: number, camX: number, camY: number) {
    if (!this.raio) return;
    const fase = this.fases.length ? Math.floor(++this.t / 34) % 2 : 0, x = Math.round(sx) - TELA_W, y = Math.round(sy) - TELA_H, chave = `${x},${y},${camX},${camY},${fase}`;
    if (chave === this.ultimo) return; this.ultimo = chave;
    this.el.style.transform = `translate(${x}px,${y}px)`;
    this.fases.forEach((f, i) => { f.style.visibility = i === fase ? '' : 'hidden'; f.style.transform = `translate(${-camX - this.mx - x}px,${-camY - this.my - y}px)`; });
  }
}
