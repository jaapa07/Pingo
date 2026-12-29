/**
 * Letras japonesas e chinesas (docs/I18N.md): Fusion Pixel Font (OFL 1.1) em 10 px (textos de 8) e 12 px (textos de 12).
 * A folha de cada idioma (assets/ui/cjk-<idioma>-<8|12>.png, gerada por tools/i18n/fontes-cjk.py) só tem os caracteres
 * usados nas traduções; a cor entra por máscara CSS. Letras latinas e números continuam na fonte autoral do jogo.
 */
import { precarregar } from '../core/assets';
import type { Tamanho } from './fonte';

export type IdiomaCjk = 'ja' | 'zh';
interface Meta { letras: string; cols: number; tam: Record<string, { cel: number; larg: string }> }
const METAS = import.meta.glob<Meta>('./gerado/cjk-*.json', { import: 'default' });
/** o idioma do jogo vem primeiro; a tela de idioma pode carregar os dois para mostrar os nomes */
const prontos: { id: IdiomaCjk; meta: Meta; pos: Map<string, number> }[] = [];

/** a letra é japonesa/chinesa (inclui kana e a pontuação de largura inteira) */
export const eCjk = (ch: string) => ch >= '\u2e80' && ch <= '\uffef';

export async function carregarLetras(id: IdiomaCjk): Promise<void> {
  if (prontos.some((p) => p.id === id)) return;
  const meta = await METAS[`./gerado/cjk-${id}.json`]();
  let css = prontos.length ? '' : '.gc{position:absolute}.gc::before,.gc::after{content:"";position:absolute;inset:0;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:var(--p);mask-position:var(--p)}.gc::before{left:1px;top:1px;right:-1px;bottom:-1px;background:var(--s)}.gc::after{background:var(--c)}';
  for (const [t, m] of Object.entries(meta.tam)) {
    const u = `url(assets/ui/cjk-${id}-${t}.png)`;
    css += `.gc-${id}-${t}{width:${m.cel}px;height:${m.cel}px}.gc-${id}-${t}::before,.gc-${id}-${t}::after{-webkit-mask-image:${u};mask-image:${u}}`;
  }
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
  if (!prontos.some((p) => p.id === id)) prontos.push({ id, meta, pos: new Map([...meta.letras].map((c, i) => [c, i])) });
  await Promise.all(Object.keys(meta.tam).map((t) => precarregar(`assets/ui/cjk-${id}-${t}.png`)));
}

export function cjkDe(ch: string, tam: Tamanho): { classe: string; x: number; y: number; w: number; dy: number } | null {
  for (const p of prontos) {
    const i = p.pos.get(ch); if (i === undefined) continue;
    const m = p.meta.tam[tam];
    return { classe: `gc-${p.id}-${tam}`, x: (i % p.meta.cols) * m.cel, y: Math.floor(i / p.meta.cols) * m.cel, w: m.larg.charCodeAt(i) - 49, dy: tam === 8 ? -1 : 1 };
  }
  return null;
}
