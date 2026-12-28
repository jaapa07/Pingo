/**
 * Confere os 20 Postos e as 20 Vendas (src/data/zonas/_servicos.ts): `npx tsx tools/verifica-servicos.mts`.
 * Chegada, capacho e balcão no lugar combinado; toda a gente, o mural, o viveiro, o rádio e as prateleiras ao alcance;
 * nada sobreposto nem escondido; e nenhum tile livre da planta antiga virou armadilha para jogos salvos ali.
 */
import { CATALOGO_INTERIOR as C } from '../src/data/catalogo-interiores';
import { TEMAS_SERVICOS } from './scenery/interior/estilos';
import type { ZonaDef } from '../src/core/tipos';

const CIDADES = ['A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10', 'A-LG', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'PP'];
let erros = 0; const E = (z: string, s: string) => { erros++; console.log(`✗ ${z}: ${s}`); };
const viz = (x: number, y: number) => [[x, y + 1], [x, y - 1], [x - 1, y], [x + 1, y]];
/** tiles livres (e alcançáveis) das plantas antigas */
const ANTIGA = {
  posto: { w: 14, h: 10, fora: new Set(['1,2', '4,2', '5,2', '6,2', '11,2', '6,3', '7,3', '8,3', '1,4', '2,5', '3,5', '12,7', '7,2']) },
  venda: { w: 12, h: 9, fora: new Set(['1,2', '2,2', '4,2', '5,2', '10,2', '8,2', '9,2', '7,3', '8,3', '9,3', '2,5', '3,5', '2,6', '9,7', '10,7']) },
};
for (const cid of CIDADES) for (const qual of ['posto', 'venda'] as const) {
  const id = `${cid}-${qual}`, z = (await import(`../src/data/zonas/${id}.ts`)).default as ZonaDef, cidade = (await import(`../src/data/zonas/${cid}.ts`)).default as ZonaDef;
  const w = z.mapaChars[0].length, h = z.mapaChars.length, dono = new Map<string, string>(), cobre = new Map<string, string>();
  if (z.mapaChars.some((l) => l.length !== w)) E(id, 'linhas tortas');
  for (const o of z.objetos ?? []) {
    const c = C[o.o]; if (!c) { E(id, `objeto fora do catálogo: ${o.o}`); continue; }
    if (o.o === 'tema') { if (!TEMAS_SERVICOS.some((t) => t.id === o.tema)) E(id, `tema ${o.tema}`); continue; }
    for (let j = 0; j < c.h; j++) for (let i = 0; i < c.w; i++) {
      const k = `${o.x + i},${o.y - j}`, ch = z.mapaChars[o.y - j]?.[o.x + i] ?? ' ', chao = !c.colisao[j].includes('#');
      if (c.parede !== (ch === '#' || undefined)) E(id, `${o.o} em (${k}) sobre "${ch}"`);
      if (!chao) { if (dono.has(k)) E(id, `${o.o} em cima de ${dono.get(k)} (${k})`); dono.set(k, o.o); }
    }
    for (let j = 0; j < c.alto; j++) for (let i = 0; i < c.w; i++) cobre.set(`${o.x + i},${o.y - c.h - j}`, o.o);
  }
  for (const [k, o] of cobre) if (dono.has(k)) E(id, `${dono.get(k)} escondido atrás de ${o} (${k})`);
  const livre = (x: number, y: number) => '.,:;+'.includes(z.mapaChars[y]?.[x] ?? ' ') && !dono.has(`${x},${y}`);
  const [ex, ey] = qual === 'posto' ? [6, 8] : [5, 7], [bx, by] = qual === 'posto' ? [7, 3] : [8, 3];
  const gente = new Set((z.npcs ?? []).map((n) => `${n.x},${n.y}`)), vis = new Set([`${ex},${ey}`]), fila = [[ex, ey]];
  while (fila.length) { const [x, y] = fila.shift()!; for (const [a, b] of viz(x, y)) { const k = `${a},${b}`; if (livre(a, b) && !gente.has(k) && !vis.has(k)) { vis.add(k); fila.push([a, b]); } } }
  if (!livre(ex, ey)) E(id, 'chegada bloqueada');
  for (const wp of cidade.warps.filter((q) => q.para.zona === id)) if (wp.para.x !== ex || wp.para.y !== ey) E(id, `${cid} aponta para (${wp.para.x},${wp.para.y})`);
  if (!cidade.warps.some((q) => q.para.zona === id)) E(id, 'a cidade não tem porta para cá');
  if (z.warps.map((q) => `${q.x},${q.y}`).join(' ') !== `${ex},${ey + 1} ${ex + 1},${ey + 1}`) E(id, 'capacho fora do lugar');
  if (!dono.get(`${bx},${by}`)?.startsWith('balcao')) E(id, 'sem balcão na frente do atendente');
  if (!vis.has(`${bx},${by + 1}`)) E(id, 'frente do balcão fora de alcance');
  for (const n of z.npcs ?? []) {
    if (!livre(n.x, n.y)) E(id, `${n.id} em tile bloqueado (${n.x},${n.y})`);
    if (cobre.has(`${n.x},${n.y}`)) E(id, `${n.id} escondido atrás de ${cobre.get(`${n.x},${n.y}`)}`);
    if (n.x === bx && n.y === by - 1) continue;
    if (!viz(n.x, n.y).some(([a, b]) => vis.has(`${a},${b}`))) E(id, `${n.id} fora de alcance`);
  }
  for (const o of z.objetos ?? []) if (o.texto || o.script) { const c = C[o.o], ok = Array.from({ length: c.w }, (_, i) => viz(o.x + i, o.y)).flat().some(([a, b]) => vis.has(`${a},${b}`)); if (!ok) E(id, `${o.o} (${o.x},${o.y}) fora de alcance`); }
  const an = ANTIGA[qual];
  for (let y = 2; y < an.h - 1; y++) for (let x = 1; x < an.w - 1; x++) { const k = `${x},${y}`; if (an.fora.has(k)) continue; if (!vis.has(k) && !gente.has(k) && !viz(x, y).some(([a, b]) => vis.has(`${a},${b}`))) E(id, `jogo salvo em (${k}) ficaria preso`); }
}
console.log(`${CIDADES.length * 2} salas · ${TEMAS_SERVICOS.length} temas · ${erros} erros`);
process.exitCode = erros ? 1 : 0;
