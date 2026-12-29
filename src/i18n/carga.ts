/**
 * Carga do catálogo EN (docs/I18N.md): só acontece se o idioma escolhido for inglês. Cada área do catálogo
 * (src/i18n/en/<área>.json) vira um pedaço de JS próprio no build (o plugin `pingo-i18n` de vite.config.ts deixa nele só
 * os pares PT → EN já traduzidos). Os pedaços ficam em `assets/`, então o Service Worker (tools/build-sw.ts) e os
 * pacotes do itch/PC/Android os levam junto, e o jogo em inglês funciona offline.
 */
import { anotarTitulos, definirIdioma, instalarCatalogo, type Idioma } from './index';
import { carregarLetras } from '../ui/fonte-cjk';

const AREAS = import.meta.glob<Record<string, string>>('./{en,ja,zh}/[!_]*.json', { import: 'default' });

/** baixa todas as áreas do catálogo de um idioma; uma área que falhar só deixa os textos dela no idioma de reserva */
const carregar = (pasta: string) => Promise.all(Object.entries(AREAS).filter(([nome]) => nome.startsWith(`./${pasta}/`)).map(async ([nome, f]) => {
  try { return await f(); } catch (e) { console.warn('[i18n] não carregou', nome, e); return {}; }
}));
/** define o idioma do jogo e espera o catálogo chegar. Japonês e chinês: um texto que faltar aparece em inglês */
export async function aplicarIdioma(i: Idioma): Promise<void> {
  if (i !== 'pt') {
    const cjk = i === 'ja' || i === 'zh';
    const [en, outro] = await Promise.all([carregar('en'), cjk ? carregar(i) : [], cjk ? carregarLetras(i).catch((e) => console.warn('[i18n] letras', e)) : undefined]);
    for (const p of en) { instalarCatalogo(p); if (cjk) anotarTitulos(p); }
    for (const p of outro) instalarCatalogo(p);
  }
  definirIdioma(i);
  document.documentElement.lang = { pt: 'pt-BR', en: 'en', ja: 'ja', zh: 'zh-Hans' }[i];
}
