/**
 * Props de vila e de campo (v2 do cenário). Mesmo contrato do catálogo exterior (docs/ZONAS.md, docs/BAKE.md);
 * os pintores ficam em tools/scenery/exterior/props.ts. As cores seguem o tileset da zona; `cor` no spawn troca o tom
 * de quem aceita (flores, barracas, guarda-sóis).
 */
import type { ObjetoCatalogo } from './catalogo-objetos';
const cheio = (w: number, h: number): string[] => Array.from({ length: h }, () => '#'.repeat(w));
const b = (w: number, h: number, alto: number, desc: string, extra: Partial<ObjetoCatalogo> = {}): ObjetoCatalogo => ({ w, h, alto, colisao: cheio(w, h), desc, ...extra });

export const CATALOGO_PROPS: Record<string, ObjetoCatalogo> = {
  /* quintal e praça */
  varal: b(3, 1, 1, 'varal de roupas entre dois mourões'),
  poco: b(2, 2, 1, 'poço de pedra com telhadinho e balde'),
  horta: b(3, 2, 0, 'horta em canteiros de tábua'),
  'pilha-lenha': b(2, 1, 0, 'pilha de lenha'),
  barris: b(2, 1, 0, 'barril e caixote'),
  carroca: b(3, 1, 1, 'carro de boi com feno'),
  barraca: b(3, 1, 2, 'barraca de feira com toldo listrado e frutas'),
  'varal-bandeiras': b(6, 1, 2, 'varal de bandeirinhas entre dois mastros; passa-se por baixo', { colisao: ['#....#'] }),
  portal: b(4, 1, 2, 'pórtico de entrada de vila; passa-se por baixo', { colisao: ['#..#'] }),
  pergolado: b(4, 1, 2, 'pergolado florido; passa-se por baixo', { colisao: ['#..#'] }),
  floreira: b(2, 1, 0, 'canteiro de flores com borda de pedra'),
  vaso: b(1, 1, 0, 'vaso de flores'),
  'mesa-praca': b(3, 1, 0, 'mesa de pedra com tabuleiro e dois banquinhos'),
  balanco: b(3, 1, 1, 'balanço de madeira'),
  'relogio-praca': b(1, 1, 2, 'relógio de praça', { luz: true }),
  bicicleta: b(2, 1, 0, 'bicicleta encostada'),
  'joao-de-barro': b(1, 1, 1, 'mourão com casinha de joão-de-barro'),
  espantalho: b(1, 1, 1, 'espantalho de chapéu de palha'),
  'feno-campo': b(2, 1, 0, 'fardos de feno'),
  colmeia: b(2, 1, 0, 'caixas de abelha'),
  'cata-vento': b(1, 1, 3, 'cata-vento de fazenda'),
  /* litoral e porto */
  'rede-secando': b(3, 1, 1, 'rede de pesca secando'),
  'guarda-sol': b(2, 1, 1, 'guarda-sol e canga'),
  'castelo-areia': b(1, 1, 0, 'castelo de areia'),
  cocos: b(1, 1, 0, 'pilha de cocos'),
  'ancora-pedra': b(1, 1, 1, 'âncora sobre pedra'),
  'remos-boia': b(1, 1, 1, 'remos e boia encostados'),
  peixes: b(1, 1, 0, 'caixote de peixe'),
  pipa: b(1, 1, 3, 'mastro com pipa no ar'),
  /* mata, campo e pedra */
  toco: b(1, 1, 0, 'toco com cogumelos'),
  hibisco: b(1, 1, 0, 'arbusto florido'),
  pedra: b(1, 1, 0, 'pedra média'),
  samambaia: b(1, 1, 0, 'samambaia (só enfeite: passa-se por cima)', { colisao: ['.'] }),
  florada: b(1, 1, 0, 'touceira de flores do campo (só enfeite)', { colisao: ['.'] }),
  /* indústria, mina e neve */
  'vagonete-minerio': b(2, 1, 0, 'vagonete de minério'),
  tambores: b(1, 1, 0, 'tambores de óleo'),
  engrenagem: b(2, 1, 1, 'engrenagem gigante em monumento'),
  'boneco-neve': b(1, 1, 1, 'boneco de neve'),
  /* gruta */
  'cogumelo-luz': b(1, 1, 0, 'cogumelos que brilham no escuro (`cor`: azul, verde, rosa)', { luz: true }),
  estalagmites: b(1, 1, 1, 'grupo de estalagmites'),
  poca: b(2, 1, 0, 'poça rasa com pingos do teto (só enfeite)', { colisao: ['..'] }),
  /* fundo do mar */
  algas: b(1, 1, 1, 'touceira de algas compridas, balançando', { animado: true }),
  anemona: b(1, 1, 0, 'anêmona (`cor`)', { animado: true }),
  esponja: b(1, 1, 1, 'esponjas em tubo (`cor`)'),
  naufragio: b(6, 2, 2, 'casco de barco de madeira afundado, com o mastro partido'),
};
