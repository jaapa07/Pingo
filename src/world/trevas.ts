/**
 * Escuridão das cavernas e neblina fechada da serra: um <canvas> do tamanho da tela, todo coberto, com buracos de borda
 * pontilhada por onde se enxerga. Um buraco acompanha o jogador (maior com o Lampião); os outros são das luzes da própria
 * zona — lava, braseiro, cristal, cogumelo aceso — e ficam presos ao mapa, com um respiro bem de leve.
 */
import type { ZonaDef } from '../core/tipos';
import { TILE, TELA_W, TELA_H } from '../core/tipos';

/** alcance da luz de cada objeto (px) e a altura do foco acima do pé dele */
const LUZES: Record<string, [raio: number, sobe: number]> = {
  braseiro: [46, 22], fogueira: [52, 6], poste: [44, 34], altar: [44, 26], cristal: [30, 10], 'poco-lava': [52, 10], fornalha: [54, 14], basalto: [20, 14], brasas: [13, 4], 'cogumelo-luz': [30, 5],
};
/** quanto se vê a cada distância (fração do raio): tudo, 3 de 4 pontos, metade, 1 de 4 */
const visivel = (d: number, x: number, y: number): boolean => d < 0.5 || (d < 0.67 && !(x % 2 === 0 && y % 2 === 0)) || (d < 0.83 && (x + y) % 2 === 1) || (d < 1 && x % 2 === 1 && y % 2 === 1);
const tela = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

export class Trevas {
  readonly el = tela(TELA_W, TELA_H);
  raio = 0; cor = '#0b0914';
  private ctx = this.el.getContext('2d')!;
  private meu?: HTMLCanvasElement;
  /** buracos fixos da zona, em duas fases (a luz da lava pulsa) */
  private fixos: HTMLCanvasElement[] = [];
  private t = 0; private ultimo = '';
  constructor() { this.el.style.display = 'none'; }

  /** luzes próprias da zona escura; chamado ao montar a zona */
  acender(z: ZonaDef) {
    this.fixos = []; this.ultimo = '';
    if (!z.escuro) return;
    const L = z.mapaChars[0].length, A = z.mapaChars.length, W = L * TILE, H = A * TILE, lava = new Set<number>(), focos: [number, number, number][] = [];
    for (const o of z.objetos ?? []) {
      if (o.o === 'lava') lava.add(o.y * L + o.x);
      const l = LUZES[o.o]; if (l) focos.push([o.x * TILE + (o.o === 'fornalha' || o.o === 'poco-lava' || o.o === 'altar' ? 24 : o.o === 'basalto' ? 16 : 8), (o.y + 1) * TILE - l[1], l[0]]);
    }
    if (!lava.size && !focos.length) return;
    // distância de cada casinha de 4 px até a lava mais próxima (varredura de ida e volta)
    const c = 4, nx = W / c, ny = H / c, dist = new Float32Array(nx * ny).fill(1e6);
    for (const k of lava) { const x = (k % L) * (TILE / c), y = Math.floor(k / L) * (TILE / c); for (let j = 0; j < TILE / c; j++) for (let i = 0; i < TILE / c; i++) dist[(y + j) * nx + x + i] = 0; }
    if (lava.size) {
      const ver = (i: number, x: number, y: number, v: number) => { if (x >= 0 && y >= 0 && x < nx && y < ny) dist[i] = Math.min(dist[i], dist[y * nx + x] + v); };
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const i = y * nx + x; ver(i, x - 1, y, 1); ver(i, x, y - 1, 1); ver(i, x - 1, y - 1, 1.41); ver(i, x + 1, y - 1, 1.41); }
      for (let y = ny - 1; y >= 0; y--) for (let x = nx - 1; x >= 0; x--) { const i = y * nx + x; ver(i, x + 1, y, 1); ver(i, x, y + 1, 1); ver(i, x + 1, y + 1, 1.41); ver(i, x - 1, y + 1, 1.41); }
    }
    for (const fase of [0, 1]) {
      const f = tela(W, H), ctx = f.getContext('2d')!, im = ctx.createImageData(W, H), alcance = 27 + fase * 4;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (visivel((dist[(y >> 2) * nx + (x >> 2)] * c) / alcance, x, y)) im.data[(y * W + x) * 4 + 3] = 255;
      for (const [fx, fy, r0] of focos) {
        const r = r0 + fase * 3;
        for (let y = Math.max(0, fy - r); y < Math.min(H, fy + r); y++) for (let x = Math.max(0, fx - r); x < Math.min(W, fx + r); x++) if (visivel(Math.hypot((x & ~3) + 2 - fx, (y & ~3) + 2 - fy) / r, x, y)) im.data[(y * W + x) * 4 + 3] = 255;
      }
      ctx.putImageData(im, 0, 0); this.fixos.push(f);
    }
  }
  /** raio do que o jogador enxerga; 0 = sem escuridão */
  definir(raio: number, cor = '#0b0914') {
    if (raio === this.raio && cor === this.cor) return;
    this.raio = raio; this.cor = cor; this.ultimo = ''; this.el.style.display = raio ? '' : 'none';
    if (!raio) return;
    const B = 8, c = tela(raio * 2, raio * 2), ctx = c.getContext('2d')!, im = ctx.createImageData(raio * 2, raio * 2);
    for (let y = 0; y < raio * 2; y++) for (let x = 0; x < raio * 2; x++) if (visivel(Math.hypot((Math.floor(x / B) + 0.5) * B - raio, (Math.floor(y / B) + 0.5) * B - raio) / raio, x, y)) im.data[(y * raio * 2 + x) * 4 + 3] = 255;
    ctx.putImageData(im, 0, 0); this.meu = c;
  }
  /** (sx, sy) = jogador na tela; só repinta quando algo saiu do lugar */
  desenhar(sx: number, sy: number, camX: number, camY: number) {
    if (!this.raio) return;
    const fase = this.fixos.length ? Math.floor(++this.t / 34) % 2 : 0, chave = `${sx},${sy},${camX},${camY},${fase}`;
    if (chave === this.ultimo) return; this.ultimo = chave;
    const x = this.ctx;
    x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, TELA_W, TELA_H); x.fillStyle = this.cor; x.fillRect(0, 0, TELA_W, TELA_H);
    x.globalCompositeOperation = 'destination-out';
    if (this.fixos.length) x.drawImage(this.fixos[fase], -camX, -camY);
    x.drawImage(this.meu!, sx - this.raio, sy - this.raio);
  }
}
