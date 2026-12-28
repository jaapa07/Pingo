import type { ZonaDef } from '../../core/tipos';
import { enfeitar } from './_enfeites';
import { grade, saidas, gente, duelista, item, placa, subBosque } from './_a1-grade';

/**
 * A-MS · Mata dos Sabiás (A-R2 a oeste → Bosque Alto ao norte). Labirinto de árvores: o caminho certo desce ao sul,
 * cruza o capinzal, sobe pela Clareira dos Sabiás, contorna pelo leste e só então chega à saída norte.
 * A saliência do capinzal noroeste é o atalho de volta. Para depois: o recanto do cipó (noroeste) e o
 * Bosque Fechado (sul), ambos com o Facão; a ilhota do Lago Parado, com o Remo.
 */
const g = grade('A-MS', [
  'TTTTTTTTTT|TTTTTTTTTT|TTTTNNTTTT|TTTTTTTTTT|TTTTTTTTTT',
  'TTTTTTTTTT|TTTTTTTTTT|TTTT::TTTT|TTTTTTTTTT|TTTTTTTTTT',
  'TTa...TTTT|Tt......TT|TT..::..TT|TTT"""""TT|TTTTTT.kTT',
  'TT....TT..|..""""..TT|T...::...T|TT""""""".|.TTTTT..TT',
  'TT.,..c...|."""""...T|T..u::....|...""""".T|TTTTTTT.TT',
  'TT....TT."|""""""..TT|TT..::..TT|T...."""..|....TT..TT',
  'TTTTTTTT."|""""".....|....::..TT|TTT.......|.TTT...TTT',
  'TTTTTTTT..|.""""..TTT|TTT.1...TT|TTTTTTT.TT|TTTT.TTTTT',
  'TTTTTTTTT.|.......TTT|TTTTTTTTTT|TTTTTTT.TT|TT...TTTTT',
  'TTTTTTTTTv|vvvvvvvTTT|TTTTTTTTTT|TTTTTTT.TT|TT.TTTTTTT',
  'TT........|.......tTT|TTTTTTTTTT|TTTTT...TT|TT.....hTT',
  'TT.""""..T|T..""""".T|TTTTTTTTTT|TTTT..."TT|TT.TTTTTTT',
  'TT.""""".T|T.."""""..|TTtTTTTtTT|TTT..""""T|T..TTTTTTT',
  'TT..""""..|...""""..T|T........T|TT..."""".|..TTTTTTTT',
  'TTt.......|.i2.....TT|T..C..C..T|T....""...|TTTTTTTTTT',
  'TT...TTTTT|TTTTTTTTTT|T...s.....|.....3..TT|TTTTTTTTTT',
  'TT.."TTTTT|TTTTTTTTTT|T..,.O...T|TTTT"""".T|TTTTTTTTTT',
  'TT.""TTTTT|TTTTTTTTTT|T........T|TTT."""".T|TTTTTTTTTT',
  'TT.."TTTTT|TTTTTTTTTT|Tt..,...tT|TTT.."""..|.TTTTTTTTT',
  'TT...TTTTT|TTTTTTTTTT|TTTT::TTTT|TTTT......|.4TTTTTTTT',
  'W:::::::::|:::..TTTTT|TTTT::TTTT|TTTTTTT.TT|..TTTTTTTT',
  'W:::::::::|:::..TTTTT|TTTT::TTTT|TTTTTT..TT|TTTTTTTTTT',
  'TTTTTTTTTT|TT:TTTTTTT|TTTT::TTTT|TTTTTT.TTT|TTTTTTTTTT',
  'TT......TT|TT:TTTTTTT|TTT.::.TTT|TTTT...TTT|TT....TTTT',
  'TT.TTTT...|..:....TT.|."""::""".|.TT..~~~~.|......TTTT',
  'TT.TTTTTTT|TT:TTT..T.|""""::""""|..T.~~~~~~|~..5..TTTT',
  'TT.TT...TT|TT:TTT.TT.|""""..""""|..T.~~;n~~|~~....TTTT',
  'TT.TT.T.TT|TT:TTT.TT.|."""""""".|..T.~~~~~~|~~~...TTTT',
  'TT.TT.T.TT|TT::::....|..""6""...|.TT.~~~~~~|~~...TTTTT',
  'TT.TT.T.TT|TTTTTTTTT.|...""""...|..T..~~~~~|~....TTTTT',
  'TT.TT.T..T|TTTTTTTT..|....,.....|..TT......|...TTTTTTT',
  'TT.TT.TT.T|TTt.......|...7......|.TTTT.TTTT|TT.TTTTTTT',
  'TT.TT.TT.T|TTTTTTTccT|TTTTTTTTTT|TTTTT.TTTT|TT.TTTTTTT',
  'TT.TT....T|TTTT.....T|TTTTTTTTTT|TTT...TTTT|TT...TTTTT',
  'TT.TTTTT.T|TTT..""..t|..TTTTTTTT|TT..TTTTTT|TTT.TTTTTT',
  'TT.......T|TT..""""..|..,TTTTTTT|T..TTTTTTT|TTT....TTT',
  'TTTTT.TTTT|TT."""""".|..jTTTTTTT|T.TTTTTTTT|TTTTTT.TTT',
  'TTTT...TTT|TT..""""..|.TTTTTTTTT|T.....TTTT|TTTT...TTT',
  'TTT..q..TT|TTT.....TT|TTTTTTTTTT|TTTTT.TTTT|TTTT.m.TTT',
  'TTT.....TT|TTTT...TTT|TTTTTTTTTT|TTT...z.TT|TTTTTTTTTT',
  'TTTT...TTT|TTTTTTTTTT|TTTTTTTTTT|TTTT.8.TTT|TTTTTTTTTT',
  'TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT',
], {
  N: ':', W: ':', a: '.', k: '.', h: '.', i: '.', j: '.', m: '.', n: ';', z: '.', u: '.', s: '.', O: '.', q: '.',
  '1': '.', '2': '.', '3': '.', '4': '.', '5': '.', '6': '"', '7': '.', '8': '.',
});
const placas = [
  placa(g, 'u', 'Norte: BOSQUE ALTO, a cidade nas copas.\nSul: boa sorte.'),
  placa(g, 's', 'CLAREIRA DOS SABIÁS\nQuem se perde na mata segue o canto: o sabiá canta sempre para o lado do nascente.\n(Leste, criatura. O nascente é o leste.)'),
];
const zona: ZonaDef = {
  id: 'A-MS', nome: 'Mata dos Sabiás', mapa: 'A', tipo: 'floresta', tileset: 'mata', musica: 'rota-dia-A', arena: 'mata', passo: 2,
  mapaChars: subBosque(g.mapa),
  objetos: placas.map((p) => p.objeto),
  placas: placas.map((p) => p.placa),
  warps: [...saidas(g, 'W', 'A-R2', 77, 12, 'o'), ...saidas(g, 'N', 'A3', 21, 29, 'n')],
  npcs: [
    gente(g, 'O', 'a-ms-observadora', 'cl-observadora', 'Observadora Lia', { mov: 'olhar', fala: ['Shhh! Está ouvindo? Sabiá-laranjeira. Canta desde as cinco da manhã, sem intervalo.', 'As árvores de tronco grosso escondem criatura. De dia cai Saguinho; de noite, só quem enxerga no escuro.', 'Ah, a saída? Pelo leste e depois para o norte. Pelo oeste você só anda em círculos — experiência própria.'] }),
    gente(g, 'q', 'a-ms-perdido', 'cl-crianca-m', 'Nico', { script: 'm-perdido', se: '!flag:m-perdido-ok' }),
    duelista(g, '1', 'A-MS-1', 'cl-mateira', 'n', 4),
    duelista(g, '2', 'A-MS-2', 'cl-crianca-f', 'o', 4),
    duelista(g, '3', 'A-MS-3', 'cl-escoteira', 'o', 4),
    duelista(g, '4', 'A-MS-4', 'cl-biologa', 'o', 5),
    duelista(g, '5', 'A-MS-5', 'cl-pescador', 'o', 3),
    duelista(g, '6', 'A-MS-6', 'cl-capoeirista', 'n', 3, { mov: 'olhar' }),
    duelista(g, '7', 'A-MS-7', 'cl-observadora', 'l', 5),
    duelista(g, '8', 'A-MS-8', 'cl-repentista', 'n', 2),
  ],
  itens: [
    item(g, 'a', 'A-MS', 'cuia-mel', 2),
    item(g, 'k', 'A-MS', 'cuia-noturna', 2),
    item(g, 'h', 'A-MS', 'garrafada'),
    item(g, 'i', 'A-MS', 'cha-cidreira'),
    item(g, 'j', 'A-MS', 'pt-07'),
    item(g, 'm', 'A-MS', 'unguento'),
    item(g, 'n', 'A-MS', 'pedra-lunar'),
    item(g, 'z', 'A-MS', 'pepita', 1, true),
    { x: 7, y: 28, item: 'pitanga', qtd: 3, oculto: true, flag: 'item:A-MS:7,28' },
    { x: 47, y: 4, item: 'mel-puro', oculto: true, flag: 'item:A-MS:47,4' },
  ],
  habitats: [
    {
      metodo: 'grama', taxa: 0.12,
      dia: [{ e: 13, nv: [10, 12], peso: 30 }, { e: 15, nv: [10, 12], peso: 30 }, { e: 95, nv: [11, 13], peso: 30 }, { e: 157, nv: [12, 14], peso: 8 }, { e: 90, nv: [13, 14], peso: 2 }],
      noite: [{ e: 43, nv: [11, 13], peso: 34 }, { e: 95, nv: [11, 13], peso: 22 }, { e: 59, nv: [11, 13], peso: 18 }, { e: 13, nv: [10, 12], peso: 12 }, { e: 17, nv: [12, 14], peso: 7 }, { e: 157, nv: [12, 14], peso: 5 }, { e: 90, nv: [13, 14], peso: 2 }],
      camadas: [
        { apos: 5, dia: [{ e: 13, nv: [22, 25], peso: 25 }, { e: 16, nv: [22, 24], peso: 20 }, { e: 95, nv: [23, 26], peso: 30 }, { e: 157, nv: [24, 27], peso: 15 }, { e: 90, nv: [25, 28], peso: 10 }], noite: [{ e: 43, nv: [23, 26], peso: 30 }, { e: 59, nv: [23, 26], peso: 25 }, { e: 95, nv: [23, 26], peso: 20 }, { e: 17, nv: [24, 27], peso: 15 }, { e: 90, nv: [25, 28], peso: 10 }] },
        { apos: 10, dia: [{ e: 14, nv: [35, 38], peso: 25 }, { e: 96, nv: [35, 38], peso: 30 }, { e: 157, nv: [34, 37], peso: 20 }, { e: 158, nv: [36, 39], peso: 10 }, { e: 90, nv: [36, 39], peso: 15 }], noite: [{ e: 44, nv: [35, 38], peso: 30 }, { e: 60, nv: [35, 38], peso: 25 }, { e: 96, nv: [35, 38], peso: 20 }, { e: 17, nv: [35, 38], peso: 15 }, { e: 90, nv: [36, 39], peso: 10 }] },
      ],
    },
    {
      metodo: 'arvore',
      dia: [{ e: 22, nv: [11, 13], peso: 45 }, { e: 16, nv: [10, 12], peso: 18 }, { e: 49, nv: [11, 13], peso: 15 }, { e: 63, nv: [12, 14], peso: 15 }, { e: 61, nv: [12, 14], peso: 7 }],
      noite: [{ e: 63, nv: [12, 14], peso: 45 }, { e: 16, nv: [10, 12], peso: 45 }, { e: 171, nv: [13, 15], peso: 10 }],
      camadas: [{ apos: 5, dia: [{ e: 22, nv: [23, 25], peso: 35 }, { e: 16, nv: [22, 24], peso: 15 }, { e: 49, nv: [23, 26], peso: 20 }, { e: 63, nv: [23, 26], peso: 20 }, { e: 61, nv: [24, 27], peso: 10 }], noite: [{ e: 63, nv: [23, 26], peso: 45 }, { e: 16, nv: [22, 24], peso: 35 }, { e: 171, nv: [24, 27], peso: 20 }] }],
    },
    { metodo: 'agua', taxa: 0.08, todos: [{ e: 37, nv: [22, 26], peso: 60 }, { e: 57, nv: [22, 26], peso: 40 }] },
    { metodo: 'pesca-velha', todos: [{ e: 37, nv: [8, 11], peso: 100 }] },
    { metodo: 'pesca-boa', todos: [{ e: 37, nv: [18, 22], peso: 100 }] },
    { metodo: 'pesca-mestra', todos: [{ e: 37, nv: [30, 34], peso: 60 }, { e: 38, nv: [32, 36], peso: 40 }] },
  ],
};
export default enfeitar(zona);
