/**
 * Rios de duas cores: depois que o compositor pinta a zona, troca a rampa da água (letras `a A e E` do tileset) de cada
 * lado de uma margem escrita na própria zona, com borda ondulada, fiapos de uma água entrando na outra e espuma animada
 * na linha do encontro. Só mexe em pixel de água: folhas, canoas, barrancos e pontes ficam como estão.
 */
import type { ZonaDef } from '../../../src/core/tipos';
import type { TilesetExterior } from '../../../src/data/tilesets/tipos';
import { MARGEM_ESCURA } from '../../../src/data/zonas/X-EA';
import { hex, ruido } from '../../pixel/tile';
import type { ZonaPintada } from './compositor';

interface Rio { margem: number[]; /** [funda, base, clara, espuma] */ oeste: string[]; leste: string[]; espuma: [string, string] }
const RIOS: Record<string, Rio> = {
  'X-EA': { margem: MARGEM_ESCURA, oeste: ['#141a30', '#202a44', '#3c5474', '#94b4c8'], leste: ['#8a6242', '#b0845a', '#d9b185', '#f7e6c6'], espuma: ['#ffffff', '#f0dcb8'] },
};
const T = 16;
export function tingirAguas(zona: ZonaDef, ts: TilesetExterior, z: ZonaPintada): void {
  const rio = RIOS[zona.id]; if (!rio) return;
  const letras = (['a', 'A', 'e', 'E'] as const).map((l) => hex(ts.paleta[l]));
  const canais = (c: number) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
  const mistura = (a: number, b: number, t: number) => { const A = canais(a), B = canais(b); return A.reduce((r, v, i) => (r << 8) | Math.round(v + (B[i] - v) * t), 0); };
  /** cor da zona → [tom, tom, mistura] na rampa da água (o raso perto da margem é mistura de dois tons); null = não é água */
  const memo = new Map<number, [number, number, number] | null>();
  const tomDe = (cor: number) => {
    let r = memo.get(cor); if (r !== undefined) return r;
    r = null;
    for (let i = 0, melhor = 5; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k <= 20; k++) {
      const m = canais(mistura(letras[i], letras[j], k / 20)), c = canais(cor), d = Math.max(...m.map((v, q) => Math.abs(v - c[q])));
      if (d < melhor) { melhor = d; r = [i, j, k / 20]; }
    }
    memo.set(cor, r); return r;
  };
  const oeste = rio.oeste.map(hex), leste = rio.leste.map(hex), [esp, esp2] = rio.espuma.map(hex);
  const W = z.larg * T, H = z.alt * T;
  const ehAgua = (tx: number, ty: number) => '~dw='.includes(zona.mapaChars[ty]?.[tx] ?? ' ');
  /** a água deste ponto é a escura? (a borda balança uns pixels e respira com os quadros) */
  const escura = (gx: number, gy: number, f: number) => {
    const x = gx + Math.sin(gy * 0.21 + f * 0.4) * 2.4 + Math.sin(gy * 0.067) * 2.6, y = gy + Math.sin(gx * 0.19 - f * 0.4) * 2.2;
    const ty = Math.max(0, Math.min(z.alt - 1, Math.floor(y / T)));
    return x < rio.margem[ty] * T;
  };
  /** a beira é arredondada: um pouco de água entra nos tiles de terra vizinhos */
  const beira = (tx: number, ty: number) => { for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) if (ehAgua(tx + u, ty + v)) return true; return false; };
  const beiras = zona.mapaChars.map((l, ty) => [...l].map((_, tx) => beira(tx, ty)));
  z.quadros.forEach((q, f) => {
    // pixels de água: os dos tiles de água e, na beira, só os ligados a eles (folha, pedra e cristal de cor parecida ficam)
    const molhado = new Uint8Array(W * H), fila: number[] = [];
    for (let gy = 0; gy < H; gy++) for (let gx = 0; gx < W; gx++) if (ehAgua(gx >> 4, gy >> 4) && tomDe(q.d[gy * W + gx])) { molhado[gy * W + gx] = 1; fila.push(gy * W + gx); }
    while (fila.length) {
      const i = fila.pop()!, x = i % W, y = (i - x) / W;
      for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + u, ny = y + v, n = ny * W + nx;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H || molhado[n] || !beiras[ny >> 4]?.[nx >> 4] || !tomDe(q.d[n])) continue;
        molhado[n] = 1; fila.push(n);
      }
    }
    for (let gy = 0; gy < H; gy++) for (let gx = 0; gx < W; gx++) {
      if (!molhado[gy * W + gx]) continue;
      const tom = tomDe(q.d[gy * W + gx])!;
      const e = escura(gx, gy, f);
      let perto = 9;
      for (const r of [1, 2, 4, 7]) if (escura(gx + r, gy, f) !== e || escura(gx - r, gy, f) !== e || escura(gx, gy + r, f) !== e || escura(gx, gy - r, f) !== e) { perto = r; break; }
      const rampa = e ? oeste : leste;
      let cor = mistura(rampa[tom[0]], rampa[tom[1]], tom[2]);
      const h = ruido(gx >> 1, (gy + f) >> 1, 31);
      if (perto === 1) cor = (gx + gy * 2 + f * 3) % 7 < 5 ? esp : esp2;
      else if (perto === 2) cor = h % 5 === 0 ? esp : e ? oeste[2] : leste[2];
      else if (perto === 4) cor = h % 4 === 0 ? (e ? leste[0] : oeste[2]) : cor;
      else if (perto === 7 && h % 11 === 0) cor = e ? leste[0] : leste[3];
      q.d[gy * W + gx] = cor;
    }
  });
}
