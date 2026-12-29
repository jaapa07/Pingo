/**
 * Japonês e chinês simplificado (docs/I18N.md). As chaves são as do catálogo EN; as traduções ficam em
 * src/i18n/ja/<área>.json e src/i18n/zh/<área>.json, no formato simples { "texto PT": "tradução" }.
 *
 *   npx tsx tools/i18n/cjk.ts lotes <área> [partes]     → tools/.cache/i18n/<área>-<n>.txt (só o que falta, com ids)
 *   npx tsx tools/i18n/cjk.ts aplicar <arquivo...>      → grava blocos "@id" / "ja=…" / "zh=…" (confere cada um)
 *   npx tsx tools/i18n/cjk.ts checar [--lista]          → resumo, erros e avisos (npm run check usa checarCjk)
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import kit from '../../src/ui/gerado/kit.json';
import { AREAS, RAIZ, coresDe, fechaCores, largura, lerArea, type Area } from './comum';
import { marcadoresBatem } from './checar';

export const LINGUAS = ['ja', 'zh'] as const;
export type Lingua = (typeof LINGUAS)[number];
type Plano = Record<string, string>;
const arq = (l: Lingua, a: Area) => join(RAIZ, `src/i18n/${l}/${a}.json`);
export const lerPlano = (l: Lingua, a: Area): Plano => (existsSync(arq(l, a)) ? JSON.parse(readFileSync(arq(l, a), 'utf8')) : {});
const idDe = (pt: string) => createHash('sha1').update(pt).digest('hex').slice(0, 8);
const esc = (s: string) => s.replace(/\n/g, '\\n').replace(/\f/g, '\\f'), desesc = (s: string) => s.replace(/\\n/g, '\n').replace(/\\f/g, '\f');
const GLOSS = join(RAIZ, 'tools/i18n/glossario-cjk.json');
/** nome PT → [ja, zh] (pessoas e lugares); criaturas ficam em letras latinas */
const glossario: Record<string, [string, string]> = existsSync(GLOSS) ? JSON.parse(readFileSync(GLOSS, 'utf8')) : {};
const cobertura = Object.fromEntries(LINGUAS.map((l) => [l, new Set(readFileSync(join(RAIZ, `tools/i18n/fontes/cobertura-${l}.txt`), 'utf8'))])) as Record<Lingua, Set<string>>;
const latinos = (kit as unknown as { fontes: Record<string, { glifos: Record<string, number[]> }> }).fontes['8'].glifos;

/** erros que impedem gravar uma tradução */
export function problemas(l: Lingua, pt: string, s: string): string[] {
  const r: string[] = [], m = marcadoresBatem(pt, s); if (m) r.push('marcadores: ' + m);
  if (!fechaCores(s)) r.push('{c:…} sem {/c}');
  if (coresDe(pt) !== coresDe(s)) r.push(`cores: ${coresDe(pt)} × ${coresDe(s)}`);
  if ((pt.match(/\f/g) ?? []).length !== (s.match(/\f/g) ?? []).length) r.push('número de \\f diferente');
  const sem = [...new Set([...s.replace(/\{[^}]*\}/g, '')].filter((c) => !/[ \n\f]/.test(c) && !latinos[c] && !cobertura[l].has(c)))];
  if (sem.length) r.push('sem glifo: ' + sem.join(' '));
  return r;
}
/** rótulo curto (uma linha): largura máxima = a maior entre PT e EN */
const larg = (s: string) => { let w = 0; for (const c of s.replace(/\{[^}]*\}/g, 'MMMMMM')) w += latinos[c] || c === ' ' ? largura(c + 'M', 8) - largura('M', 8) : 10; return w; };
export function avisos(l: Lingua, pt: string, s: string, en: string): string[] {
  const r: string[] = [];
  if (!/[\n\f]/.test(pt) && larg(pt) <= 180) { const max = Math.max(larg(pt), larg(en), 24); if (larg(s) > max + 4) r.push(`largo: ${larg(s)} px (cabe ${max})`); }
  for (const [n, t] of Object.entries(glossario)) if (/[ -]/.test(n) && pt.includes(n) && !s.includes(t[l === 'ja' ? 0 : 1])) r.push(`nome: ${n} → ${t[l === 'ja' ? 0 : 1]}`);
  if (pt === s && /[a-záéíóúãõç]{4}/i.test(pt)) r.push('igual ao português');
  return r;
}
/** letras usadas nas traduções que não estão na folha gerada (viram "?" no jogo) */
export function letrasForaDaFolha(l: Lingua): string[] {
  const f = join(RAIZ, `src/ui/gerado/cjk-${l}.json`), tem = new Set<string>(existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')).letras : ''), r = new Set<string>();
  for (const a of AREAS) for (const s of Object.values(lerPlano(l, a))) for (const c of s) if (!latinos[c] && !/\s/.test(c) && !tem.has(c)) r.add(c);
  return [...r];
}
export interface ResumoCjk { lingua: Lingua; total: number; feitas: number; erros: string[]; avisos: string[]; faltam: string[] }
export function checarCjk(): ResumoCjk[] {
  return LINGUAS.map((lingua) => {
    const r: ResumoCjk = { lingua, total: 0, feitas: 0, erros: [], avisos: [], faltam: [] };
    for (const a of AREAS) {
      const en = lerArea(a), p = lerPlano(lingua, a);
      for (const [pt, v] of Object.entries(en)) {
        r.total++; const s = p[pt]; if (!s) { r.faltam.push(`[${a}] ${esc(pt).slice(0, 90)}`); continue; }
        r.feitas++;
        for (const e of problemas(lingua, pt, s)) r.erros.push(`[${a}] @${idDe(pt)} ${e} — ${esc(s).slice(0, 70)}`);
        for (const e of avisos(lingua, pt, s, v.en)) r.avisos.push(`[${a}] @${idDe(pt)} ${e} — ${esc(pt).slice(0, 50)} ⇒ ${esc(s).slice(0, 50)}`);
      }
    }
    return r;
  });
}

const [cmd, ...args] = process.argv.slice(2);
if (process.argv[1]?.endsWith('cjk.ts')) {
  if (cmd === 'lotes') {
    const a = args[0] as Area, partes = Number(args[1] ?? 1), en = lerArea(a), ja = lerPlano('ja', a), zh = lerPlano('zh', a);
    const l = Object.entries(en).filter(([pt]) => !ja[pt] || !zh[pt]);
    const soma = l.reduce((n, [pt]) => n + pt.length + 20, 0); let n = 0, parte = 0, cur = '', arqAnt = '';
    const dir = join(RAIZ, 'tools/.cache/i18n'); mkdirSync(dir, { recursive: true });
    const saidas: string[] = Array.from({ length: partes }, () => '');
    for (const [pt, v] of l) {
      parte = Math.min(partes - 1, Math.floor((n * partes) / Math.max(1, soma))); n += pt.length + 20;
      const c = v.ctx.split(' | ')[0], [f, quem] = c.split(' · '), b = f.replace(/:\d+$/, '').replace('src/', '');
      cur = ''; if (b !== arqAnt || !saidas[parte]) cur += `## ${b}\n`; arqAnt = b;
      saidas[parte] += `${cur}@${idDe(pt)}${quem && !/^(f\(\)|fala)$/.test(quem) ? ` [${quem}]` : ''} ${esc(pt)}\n`;
    }
    saidas.forEach((s, i) => { const f = join(dir, `${a}-${i + 1}.txt`); writeFileSync(f, s); console.log(f, s.split('\n').length - 1, 'linhas', s.length, 'letras'); });
  } else if (cmd === 'faltam') { // o que ainda falta de um lote: cjk.ts faltam <arquivo do lote>
    const feito = Object.fromEntries(LINGUAS.map((l) => [l, new Set(AREAS.flatMap((a) => Object.keys(lerPlano(l, a)).map(idDe)))]));
    const l = readFileSync(args[0], 'utf8').split('\n').filter((x) => x[0] === '@' && LINGUAS.some((g) => !feito[g].has(x.slice(1, 9))));
    console.log(l.join('\n')); console.log(`# faltam ${l.length}`);
  } else if (cmd === 'aplicar') {
    // um de cada vez: duas gravações na mesma área perderiam textos
    const trava = join(RAIZ, 'tools/.cache/i18n/trava'); for (let i = 0; ; i++) { try { mkdirSync(trava); break; } catch { if (i > 120) throw new Error(`apague ${trava} (gravação interrompida)`); Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250); } }
    process.on('exit', () => rmdirSync(trava));
    const onde = new Map<string, [Area, string, string]>(); for (const a of AREAS) for (const [pt, v] of Object.entries(lerArea(a))) onde.set(idDe(pt), [a, pt, v.en]);
    const planos = new Map<string, Plano>(); let ok = 0, ruins = 0; const av: string[] = [];
    for (const f of args) {
      let id = '';
      readFileSync(f, 'utf8').split('\n').forEach((linha, i) => {
        if (!linha.trim() || linha.startsWith('#')) return;
        if (linha.startsWith('@')) { id = linha.slice(1, 9); if (!onde.has(id)) { console.log(`✗ ${f}:${i + 1} id @${id} não existe`); ruins++; } return; }
        const m = /^(ja|zh)=(.*)$/.exec(linha), o = onde.get(id);
        if (!m || !o) { console.log(`✗ ${f}:${i + 1} linha estranha: ${linha.slice(0, 60)}`); ruins++; return; }
        const l = m[1] as Lingua, s = desesc(m[2].trim()), p = s ? problemas(l, o[1], s) : ['vazio'];
        if (p.length) { console.log(`✗ ${f}:${i + 1} @${id} ${l}: ${p.join('; ')}`); ruins++; return; }
        for (const x of avisos(l, o[1], s, o[2])) av.push(`! @${id} ${l}: ${x} ⇒ ${s.slice(0, 40)}`);
        const k = l + ' ' + o[0]; if (!planos.has(k)) planos.set(k, lerPlano(l, o[0])); planos.get(k)![o[1]] = s; ok++;
      });
    }
    for (const [k, p] of planos) {
      const [l, a] = k.split(' ') as [Lingua, Area], ord: Plano = {}; for (const pt of Object.keys(lerArea(a))) if (p[pt]) ord[pt] = p[pt];
      mkdirSync(join(RAIZ, `src/i18n/${l}`), { recursive: true }); writeFileSync(arq(l, a), JSON.stringify(ord, null, 1) + '\n');
    }
    console.log(av.join('\n')); console.log(`${ok} gravada(s) · ${ruins} com problema · ${av.length} aviso(s)`); process.exit(ruins ? 1 : 0);
  } else for (const r of checarCjk()) {
    console.log(`${r.lingua}: ${r.feitas}/${r.total} · ${r.erros.length} erro(s) · ${r.avisos.length} aviso(s)`);
    if (args.includes('--lista')) console.log([...r.erros, ...r.avisos, ...r.faltam.map((x) => 'falta ' + x)].join('\n'));
  }
}
