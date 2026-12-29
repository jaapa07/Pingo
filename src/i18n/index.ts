/**
 * Idiomas do jogo (docs/I18N.md). Os dados e o código continuam em português; o catálogo EN mapeia o texto PT exato
 * (ou o modelo com marcadores) para o texto em inglês, e a troca acontece onde o texto vira tela:
 *  - `tela(str)`: usado por `ui/fonte.ts` (texto/escrever/medir/quebrar) e por `substituir` do diálogo — troca a frase
 *    inteira se ela estiver no catálogo; senão devolve como veio (cai para o PT, nunca quebra);
 *  - `tr(modelo, valores)`: frases montadas em código. `tr('{nome} usou {golpe}!', { nome, golpe })`. Os valores de texto
 *    também passam pelo catálogo (nome de golpe, de item, de tipo…); nomes de criaturas e pessoas não estão nele e passam
 *    iguais. Marcadores são `{palavra}`; `{c:cor}…{/c}`, `{JOGADOR}`/`{RIVAL}` (sem valor), `\n` e `\f` passam intactos.
 * Em português nada é consultado: `tr` só preenche o modelo, e o resultado é idêntico ao texto montado antes.
 * Este módulo não toca no DOM nem em `import.meta.glob` (o motor de batalha roda também no Node, nos testes);
 * a carga do catálogo fica em `i18n/carga.ts`.
 */
export type Idioma = 'pt' | 'en' | 'ja' | 'zh';
export const IDIOMAS: Idioma[] = ['pt', 'en', 'ja', 'zh'];
export const eIdioma = (x: unknown): x is Idioma => IDIOMAS.includes(x as Idioma);

let idioma: Idioma = 'pt';
const catalogo = new Map<string, string>();
/** saídas recentes de `tr` em inglês: `tela` não as acusa como texto sem tradução */
const produzidos = new Set<string>();
const faltas = new Set<string>();
const DEV = !!(import.meta as { env?: { DEV?: boolean } }).env?.DEV;

export const idiomaAtual = (): Idioma => idioma;
/** qualquer idioma que não seja o português (números com ponto decimal, siglas de status e ordem das frases do catálogo) */
export const foraDoPt = () => idioma !== 'pt';
export const emCjk = () => idioma === 'ja' || idioma === 'zh';
export function definirIdioma(i: Idioma) { idioma = eIdioma(i) ? i : 'pt'; }
/** catálogo EN como reserva do japonês/chinês: anota quais nomes já têm título (`classeDe`) */
export function anotarTitulos(pares: Record<string, string>) { for (const [k, v] of Object.entries(pares)) if (TITULO_EN.test(v)) comTitulo.add(k); }
/** acrescenta traduções ao catálogo (valores vazios são ignorados: caem para o PT) */
export function instalarCatalogo(pares: Record<string, string>) { for (const [k, v] of Object.entries(pares)) if (v) { catalogo.set(k, v); if (DEV) guardarPalavras(v); } }
/**
 * nomes que são iguais nos dois idiomas e aparecem sozinhos na tela (criaturas, o nome do jogador, apelidos): não entram
 * na lista de textos sem tradução. Só tem efeito em desenvolvimento.
 */
export function nomesFixos(nomes: Iterable<string | null | undefined>) { if (DEV) for (const n of nomes) if (n) guardarPalavras(n); }
export const tamanhoCatalogo = () => catalogo.size;
/** textos que apareceram em inglês sem tradução nesta sessão (só em desenvolvimento; os testes leem por window.__pingo.i18n) */
export const semTraducao = () => [...faltas];

/** idioma sugerido pelo navegador: português, japonês ou chinês se for um deles; o resto → inglês */
export function idiomaDoNavegador(): Idioma {
  const n = typeof navigator !== 'undefined' ? navigator.languages?.[0] ?? navigator.language ?? '' : '';
  return /^pt\b/i.test(n) ? 'pt' : /^ja\b/i.test(n) ? 'ja' : /^zh\b/i.test(n) ? 'zh' : 'en';
}

/*
 * Lista dos textos sem tradução (só em desenvolvimento). Um texto que já está em inglês volta a passar por `tela` quando a
 * tela o mostra (a fonte recebe a saída de `t`/`tr`/`tela`, as caixas do diálogo depois de `{JOGADOR}` e de `\f`, as
 * linhas de `quebrar`, rótulos montados como "Nº 011 Bem-te-viço" ou "◀ Back"): ele não está no catálogo como chave e não
 * pode aparecer na lista. Por isso um texto só é acusado se tiver alguma palavra (2+ letras) que não esteja no
 * vocabulário do inglês: as palavras das traduções do catálogo e dos `nomesFixos`.
 */
const vocabulario = new Set<string>();
const conferidos = new Set<string>();
const PALAVRA = /[A-Za-zÀ-ÖØ-öø-ÿ]{2,}/g;
function guardarPalavras(s: string) { for (const p of s.match(PALAVRA) ?? []) vocabulario.add(p.toLowerCase()); }
function faltou(s: string) {
  if (!DEV || faltas.has(s) || produzidos.has(s) || conferidos.has(s)) return;
  if (conferidos.size > 20000) conferidos.clear();
  conferidos.add(s);
  if (/^[a-z0-9]+(-[a-z0-9]+)+$/.test(s)) return; // id interno ("b7-patrao"), não é texto de tela
  const palavras = s.replace(/\{[^}]*\}/g, ' ').match(PALAVRA); // sem as marcações ({c:cor}, {/c}, {marcador})
  // a última palavra pode vir cortada (nome encolhido para caber: "Tamanduá-Cop")
  const conhecida = (p: string, ultima: boolean) => { const q = p.toLowerCase(); if (vocabulario.has(q)) return true; if (!ultima || q.length < 2) return false; for (const v of vocabulario) if (v.startsWith(q)) return true; return false; };
  if (!palavras || palavras.every((p, i) => conhecida(p, i === palavras.length - 1))) return;
  faltas.add(s); console.info('[i18n] sem tradução:', JSON.stringify(s));
}
function produzido(s: string) { if (produzidos.size > 4000) produzidos.clear(); produzidos.add(s); return s; }

/** tradução exata de uma frase pronta (sem marcadores a preencher); sem tradução devolve a própria frase */
export function t(s: string): string {
  if (idioma === 'pt' || !s) return s;
  const e = catalogo.get(s);
  if (e !== undefined) return produzido(e);
  faltou(s); return s;
}
/** usado no ponto em que o texto vira tela (fonte bitmap e diálogo) */
export function tela(s: string): string {
  if (idioma === 'pt' || !s) return s;
  const e = catalogo.get(s);
  if (e !== undefined) return e;
  faltou(s); return s;
}

export type Valores = Record<string, string | number | null | undefined>;
const MARCADOR = /\{([A-Za-z][A-Za-z0-9_]*)\}/g;
/** valor de texto de `tr` em inglês: tradução do catálogo, ou o próprio valor (nome de criatura/pessoa, número…) */
function valorEn(v: string) { const e = catalogo.get(v); if (e !== undefined) return e; faltou(v); return v; }
/** frase montada: troca o modelo (se houver tradução) e preenche os marcadores; valores de texto também são traduzidos */
export function tr(modelo: string, valores?: Valores): string {
  const ing = idioma !== 'pt';
  let m = modelo;
  if (ing) { const e = catalogo.get(modelo); if (e !== undefined) m = e; else faltou(modelo); }
  let vazio = false;
  if (valores) m = m.replace(MARCADOR, (todo, k: string) => { if (!(k in valores)) return todo; const v = valores[k]; if (v === '') vazio = true; return v == null ? '' : typeof v === 'number' ? String(v) : ing ? valorEn(v) : v; });
  // em inglês, um valor vazio (classe omitida por `classeDe`) não deixa espaço sobrando
  if (ing && vazio) m = m.replace(/^ +/, '').replace(/(\S) {2,}/g, '$1 ');
  return ing ? produzido(m) : m;
}
/**
 * classe de treinador para `tr('{classe} {nome}…')`. Muitos nomes já trazem um título ("Peão Laço-Firme",
 * "Pescador Traíra"); em inglês "Cowhand Ranch Hand Laço-Firme" / "Fisher Fisher Traíra" soa quebrado, então a classe
 * sai quando o nome traduzido já começa com um título (Líder fica: "Leader Sailor Netuno Silva"). Em português, a classe.
 */
const TITULO_EN = /^(Ranch Hand|Drover|Climber|Mountaineer|Smith|Blacksmith|Scout|Diver|Fisher|Prospector|Woodswoman|Hiker|Apprentice Guardian) /;
/** nomes (PT) que já trazem um título, segundo o catálogo EN: a mesma regra vale em japonês e chinês */
const comTitulo = new Set<string>();
export function classeDe(tr: { classe: string; nome: string }): string {
  if (idioma === 'pt' || tr.classe === 'Líder') return tr.classe;
  const c = catalogo.get(tr.classe) ?? tr.classe, n = catalogo.get(tr.nome) ?? tr.nome;
  if (emCjk()) return n.startsWith(c) || comTitulo.has(tr.nome) ? '' : tr.classe;
  return n.startsWith(c + ' ') || TITULO_EN.test(n) ? '' : tr.classe;
}
/** junta uma lista como na fala: "A, B e C" / "A, B and C" (`conj` 'ou' → "ou"/"or"); os itens já vêm traduzidos */
export function juntar(itens: string[], conj: 'e' | 'ou' = 'e'): string {
  if (idioma === 'ja') return itens.join(conj === 'e' ? 'と' : 'か');
  if (idioma === 'zh') return itens.length < 2 ? (itens[0] ?? '') : itens.slice(0, -1).join('、') + (conj === 'e' ? '和' : '或') + itens[itens.length - 1];
  const c = idioma === 'en' ? (conj === 'e' ? 'and' : 'or') : conj;
  return itens.length < 2 ? (itens[0] ?? '') : itens.slice(0, -1).join(', ') + ' ' + c + ' ' + itens[itens.length - 1];
}
/** marcadores `{x}` de um texto (sem cores), em ordem alfabética — o PT e o EN de uma entrada precisam ter os mesmos */
export function marcadores(s: string): string[] { return [...s.matchAll(MARCADOR)].map((x) => x[1]).sort(); }
