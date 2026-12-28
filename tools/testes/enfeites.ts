/** Enfeites (src/data/zonas/_enfeites.ts): nada do que se alcançava pode ficar preso. Compara a zona com e sem enfeite,
 *  automático ou posto à mão (peças de catalogo-props), e acusa peça em cima de peça, de água ou de parede. */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Comando, ZonaDef } from '../../src/core/tipos';
import { CATALOGO_EXTERIOR } from '../../src/data/catalogo-objetos';
import { CATALOGO_PROPS } from '../../src/data/catalogo-props';
import { CATALOGO_INTERIOR } from '../../src/data/catalogo-interiores';
import { ORIGINAIS } from '../../src/data/zonas/_enfeites';
import { blocos, cadaComando, carregar } from '../verify/dados';

const DIR = join(import.meta.dirname, '../../src/data/zonas');
/** peças altas mas vazadas: dá para ver quem está atrás */
const VAZADAS = new Set(['varal-bandeiras']);
let erros = 0, total = 0, pecas = 0;
// nome repetido trocaria um móvel de interior por uma peça de rua
for (const n of Object.keys(CATALOGO_PROPS)) if (n in CATALOGO_INTERIOR) { erros++; console.log(`✗ "${n}" existe nos dois catálogos`); }
function alcance(z: ZonaDef, x0: number, y0: number): Set<number> {
  const W = z.mapaChars[0].length, bloq = new Set<number>(), v = new Set<number>([y0 * W + x0]), f = [[x0, y0]];
  for (const o of z.objetos ?? []) CATALOGO_EXTERIOR[o.o]?.colisao.forEach((l, j, a) => [...l].forEach((c, i) => { if (c === '#') bloq.add((o.y - a.length + 1 + j) * W + o.x + i); }));
  while (f.length) { const [x, y] = f.pop()!; for (const [i, j] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const a = x + i, b = y + j, k = b * W + a, c = z.mapaChars[b]?.[a]; if (c === undefined || v.has(k) || bloq.has(k) || '#TtbfMC '.includes(c)) continue; v.add(k); f.push([a, b]); } }
  return v;
}
for (const arq of readdirSync(DIR).filter((a) => !a.startsWith('_') && readFileSync(join(DIR, a), 'utf8').includes('enfeitar('))) {
  const z = (await import(join(DIR, arq))).default as ZonaDef, crua = ORIGINAIS.get(z.id)!, W = z.mapaChars[0].length; total++;
  const o: ZonaDef = { ...crua, objetos: (crua.objetos ?? []).filter((s) => !(s.o in CATALOGO_PROPS)) };
  pecas += (z.objetos?.length ?? 0) - (o.objetos?.length ?? 0) + z.mapaChars.reduce((n, l, y) => n + [...l].filter((c, x) => c !== o.mapaChars[y][x] && 'Tb'.includes(c)).length, 0);
  const w0 = z.warps[0], a = alcance(o, w0.x, w0.y), b = alcance(z, w0.x, w0.y), cobertos = new Set<number>();
  const dono = new Map<number, string>();
  for (const s of z.objetos ?? []) CATALOGO_EXTERIOR[s.o]?.colisao.forEach((l, j, c) => [...l].forEach((ch, i) => {
    const x = s.x + i, y = s.y - c.length + 1 + j, k = y * W + x, chao = z.mapaChars[y]?.[x];
    if (s.o in CATALOGO_PROPS && (chao === undefined || (ch === '#' && !'.,:;"%'.includes(chao)))) { erros++; console.log(`✗ ${z.id}: ${s.o} em (${x}, ${y}) sobre "${chao}"`); }
    if (ch !== '#') return;
    if (dono.has(k) && (s.o in CATALOGO_PROPS || dono.get(k)! in CATALOGO_PROPS)) { erros++; console.log(`✗ ${z.id}: ${s.o} e ${dono.get(k)} no mesmo tile (${x}, ${y})`); }
    dono.set(k, s.o);
  }));
  for (const s of (z.objetos ?? []).filter((s) => !(o.objetos ?? []).includes(s))) CATALOGO_EXTERIOR[s.o].colisao.forEach((l, j, c) => [...l].forEach((_, i) => cobertos.add((s.y - c.length + 1 + j) * W + s.x + i)));
  // peça alta não pode esconder placa, pessoa, item, porta, canteiro nem obstáculo de amuleto (o que se vê tem de ser visto)
  const aVista = new Map<number, string>();
  for (const s of z.objetos ?? []) if (/^placa/.test(s.o)) aVista.set(s.y * W + s.x, 'placa');
  for (const p of z.npcs ?? []) aVista.set(p.y * W + p.x, 'pessoa ' + p.id);
  for (const p of z.itens ?? []) aVista.set(p.y * W + p.x, 'item');
  for (const p of z.warps) aVista.set(p.y * W + p.x, 'passagem');
  z.mapaChars.forEach((l, y) => [...l].forEach((c, x) => { if ('Ccrp'.includes(c)) aVista.set(y * W + x, 'tile "' + c + '"'); }));
  for (const s of z.objetos ?? []) {
    if (!(s.o in CATALOGO_PROPS) || VAZADAS.has(s.o)) continue;
    const c = CATALOGO_EXTERIOR[s.o];
    for (let j = 0; j < c.alto; j++) for (let i = 0; i < c.w; i++) { const q = aVista.get((s.y - c.h - j) * W + s.x + i); if (q) { erros++; console.log(`✗ ${z.id}: ${s.o} em (${s.x}, ${s.y}) esconde ${q} em (${s.x + i}, ${s.y - c.h - j})`); } }
  }
  for (const k of a) { const x = k % W, y = (k / W) | 0; if (!b.has(k) && !cobertos.has(k) && !'Tb'.includes(z.mapaChars[y][x])) { erros++; if (erros < 20) console.log(`✗ ${z.id}: (${x}, ${y}) ficou preso`); } }
  // grama que vira estrada sob uma pessoa (ilhota de um tile na praça) só muda o desenho; qualquer outra troca é erro
  const trocou = (x: number, y: number) => { const a = o.mapaChars[y][x], n = z.mapaChars[y][x]; return a !== n && !('.,'.includes(a) && n === ':'); };
  for (const [q, l] of [['warp', z.warps], ['pessoa', z.npcs ?? []], ['item', z.itens ?? []]] as const) for (const p of l) if (cobertos.has(p.y * W + p.x) || trocou(p.x, p.y)) { erros++; console.log(`✗ ${z.id}: ${q} em (${p.x}, ${p.y}) coberto`); }
}
// chegar por porta, voo, barco ou evento nunca pode pôr o jogador em cima de uma peça
const d = await carregar(), livre = (id: string, x: number, y: number) => { const z = d.zonas.get(id); if (!z) return true; const { w, b } = blocos(z); const c = z.mapaChars[y]?.[x] ?? '#'; return '~dw'.includes(c) || (!b[y * w + x] && !'#TtbfM '.includes(c)) || z.warps.some((k) => k.x === x && k.y === y); };
let destinos = 0;
const confere = (de: string, id: string, x: number, y: number) => { destinos++; if (!livre(id, x, y)) { erros++; console.log(`✗ ${id}: ${de} leva a (${x}, ${y}), que está ocupado`); } };
for (const z of d.zonas.values()) { if (z.id.startsWith('_')) continue; for (const w of z.warps) confere(`passagem de ${z.id}`, w.para.zona, w.para.x, w.para.y); if (z.pouso) confere('pouso', z.id, z.pouso[0], z.pouso[1]); }
for (const ev of d.eventos.values()) if (!ev.id.startsWith('teste')) cadaComando(ev.passos, (c) => { if (c[0] === 'warp') confere(`evento ${ev.id}`, String(c[1]), Number(c[2]), Number(c[3])); });
// cenas em que o jogo anda sozinho com o jogador ignoram colisão: o trajeto inteiro, a partir do gatilho, tem de estar livre
const PASSO: Record<string, [number, number]> = { n: [0, -1], s: [0, 1], l: [1, 0], o: [-1, 0] }; let trajetos = 0;
const seguir = (ev: string, passos: Comando[], pos: { z: string; x: number; y: number }, fundo = 0) => {
  for (const c of passos) {
    if (c[0] === 'warp') Object.assign(pos, { z: String(c[1]), x: Number(c[2]), y: Number(c[3]) });
    else if (c[0] === 'se') for (const ramo of [c[2], c[3]]) { if (Array.isArray(ramo)) seguir(ev, ramo as Comando[], { ...pos }, fundo); }
    else if (c[0] === 'chamar' && fundo < 4) { const e = d.eventos.get(String(c[1])); if (e) seguir(e.id, e.passos, pos, fundo + 1); }
    else if (c[0] === 'mover' && c[1] === 'jogador') for (const dir of c[2] as string[]) { trajetos++; pos.x += PASSO[dir][0]; pos.y += PASSO[dir][1]; if (!livre(pos.z, pos.x, pos.y)) { erros++; console.log(`✗ ${pos.z}: a cena ${ev} passa por (${pos.x}, ${pos.y}), que está ocupado`); } }
  }
};
for (const z of d.zonas.values()) if (!z.id.startsWith('_')) for (const g of z.gatilhos ?? []) { const e = d.eventos.get(g.script); if (e) seguir(e.id, e.passos, { z: z.id, x: g.x, y: g.y }); }
console.log(`${erros ? '✗' : '✔'} enfeites: ${total} zonas, ${pecas} peças novas, ${destinos} destinos, ${trajetos} passos de cena, ${erros} erro(s)`);
if (erros) process.exit(1);
