import type { ZonaDef } from '../../core/tipos';
import { enfeitar } from './_enfeites';
import { grade } from './_a2-grade';

/**
 * A-R5 Encosta da Fumaça (passo 7): de Serra Fumaça (oeste) desce até Vila Ferrugem (leste). Duas barreiras de
 * rocha rachada fecham a estrada: só passa quem tem o Quebra-pedra (insígnia Lamparina). As saliências do meio
 * são atalho de descida. Para depois: a ilhota do açude (Remo), o balcão da trepadeira (Escalar) e o cofre
 * do pedregulho (Força).
 */
const g = grade('A-R5', 90, [
  'TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT',
  'TTTTTTTTTT|TT#TTTTTTT|TTTTTTTTTT|TTTTTTTTTT|#TTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT',
  'TT..t.....|..#.."""".|....T.....|..""""....|#...t.....|..""""""..|.########.|...T......|....TTTTTT',
  'TT........|..#.""""".|..........|.""""""...|#.........|.""""""...|.#..k...#.|..........|.....TTTTT',
  'TT...,....|..#.""""".|.....2....|.""""""...|#..,......|.""""""...|.#......#.|....""""..|......TTTT',
  'TT........|..#.."""".|..........|..""""....|#.........|..""""....|.###e####.|..."""""".|.......TTT',
  'TTT.......|..#.......|..........|..........|#.........|..........|..........|..."""""".|.......TTT',
  'TTT.......|..#.......|.....:::::|::::::::::|#.........|..........|....4.....|....""""..|........TT',
  'TT........|..#.......|.....:....|.........:|r:::::::::|:.........|..........|..........|........TT',
  'TT........|..#..t....|.....:....|..........|#.........|:.....T...|..........|..........|..t.....TT',
  'TT..C.C...|..#.......|.....:....|...3......|#.........|:.........|..........|.....T....|........TT',
  'TT........|..#.......|.....:....|..........|#...""""..|:.........|...""""...|..........|........TT',
  'TT........|..#.......|.....:....|..""""....|#.."""""".|:.........|..""""""..|..........|.......TTT',
  'T......s..|..#.......|.....:....|.""""""...|#.."""""".|:.........|..""""""..|..........|.......TTT',
  'W:::::::::|::r:::::::|::::::....|.""""""...|#...""""..|:.........|...""""...|......5...|........TT',
  'T.........|..#.......|..........|..""""....|#.........|:.........|..........|..........|........TT',
  'TT........|..#...1...|..........|..........|#.........|::::::::::|::::::::::|::::::::::|:::::::::E',
  'TT........|..#.......|..........|..........|#.........|..........|..........|..........|.......q.T',
  'TT..""""..|..#vvvvvvv|vvvvvvvvvv|vvvvvv....|#.....6...|..........|....7.....|..""""....|........TT',
  'TT."""""".|..#.......|..........|..........|#.........|...""""...|..........|.""""""...|.......TTT',
  'TT."""""".|..#..~~~~~|~~........|...""""...|#.........|..""""""..|..........|.""""""...|.......TTT',
  'TT..""""..|..#.~~~~~~|~~~.......|..""""""..|#....T....|..""""""..|...#p###..|..""""....|......TTTT',
  'TT........|..#.~~;;~~|~~~~......|..""""""..|#.........|...""""...|...#.y.#..|..........|.....TTTTT',
  'TTT.......|..#.~~;n~~|~~~~......|...""""...|#.........|..........|...#.###..|.....t....|....TTTTTT',
  'TTT....t..|..#.~~~~~~|~~~.......|..........|#....,....|..........|...###....|..........|...TTTTTTT',
  'TTTT......|..#..~~~~~|~~........|......t...|#.........|.....t....|..........|.........T|TTTTTTTTTT',
  'TTTTT.....|..#.......|..........|..........|#.........|..........|.........T|TTTTTTTTTT|TTTTTTTTTT',
  'TTTTTTT...|..#.......|.......TTT|TTT.......|#.......TT|TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT',
  'TTTTTTTTTT|TT#TTTTTTT|TTTTTTTTTT|TTTTTTTTTT|#TTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT',
  'TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT|TTTTTTTTTT',
], { W: ':', E: ':', n: ';' });
const zona: ZonaDef = {
  id: 'A-R5', nome: 'Encosta da Fumaça', mapa: 'A', tipo: 'rota', tileset: 'serra', musica: 'rota-dia-A', arena: 'mata', passo: 7,
  mapaChars: g.mapa,
  objetos: [
    { o: 'cuieira', x: 19, y: 11, cor: 'preta', script: 'cuieira' }, // cuieira (spec 10A-6, src/data/eventos/captura.ts)
    { o: 'placa', ...g.p('s'), texto: 'ENCOSTA DA FUMAÇA\n← Serra Fumaça · Vila Ferrugem →\nCuidado: rocha rachada na pista. Quem não quebra, não passa.' },
    { o: 'placa', ...g.p('q'), texto: 'VILA FERRUGEM a 50 passos.\n"Cidade operária: aqui até o galo canta em turno."' },
    { o: 'araucaria', x: 5, y: 6 }, { o: 'araucaria', x: 20, y: 3 }, { o: 'araucaria', x: 30, y: 16 }, { o: 'araucaria', x: 44, y: 25 }, { o: 'araucaria', x: 58, y: 21 }, { o: 'araucaria', x: 72, y: 20 }, { o: 'araucaria', x: 83, y: 12 },
    { o: 'bromelia', x: 17, y: 9 }, { o: 'cupinzeiro', x: 33, y: 6 }, { o: 'pedra-grande', x: 70, y: 10 }, { o: 'tronco-caido', x: 45, y: 22 }, { o: 'bromelia', x: 58, y: 5 }, { o: 'cupinzeiro', x: 80, y: 8 },
    { o: 'tronco-caido', x: 27, y: 24 }, { o: 'pedra-grande', x: 53, y: 11 }, { o: 'cupinzeiro', x: 47, y: 13 },
  ],
  warps: [
    { ...g.p('W'), para: { zona: 'A7', x: 48, y: 14, dir: 'o' }, tipo: 'borda' },
    { ...g.p('E'), para: { zona: 'A8', x: 1, y: 15, dir: 'l' }, tipo: 'borda' },
  ],
  npcs: [
    { id: 'ar5-cantoneiro', sprite: 'npc-homem-3', x: 9, y: 15, dir: 'l', fala: ['Sou cantoneiro da estrada. Rolou pedra de novo e a minha picareta pediu demissão.', 'Com o Quebra-pedra e uma parceira de Pedra, Terra, Ferro ou Ginga, a rocha rachada vira cascalho.'] },
    { id: 'ar5-catadora', sprite: 'npc-mulher-3', x: 44, y: 11, mov: 'vagar', fala: ['De dia a encosta é dos Papagaiozins e dos Preguinhos. De noite sai Ouriço-Mirim e, com sorte, um Jaguatirim.', 'Dizem que nas árvores grossas dorme um Urutauzim. De dia ele finge que é galho. De noite, finge melhor ainda.'] },
    { id: 'A-R5-1', sprite: 'cl-escoteira', ...g.p('1'), dir: 'n', treinador: 'A-R5-1', visao: 2 },
    { id: 'A-R5-2', sprite: 'cl-observadora', ...g.p('2'), dir: 's', mov: 'olhar', treinador: 'A-R5-2', visao: 3 },
    { id: 'A-R5-3', sprite: 'cl-vaqueiro', ...g.p('3'), dir: 'o', treinador: 'A-R5-3', visao: 4 },
    { id: 'A-R5-4', sprite: 'cl-montanhista', ...g.p('4'), dir: 's', treinador: 'A-R5-4', visao: 4 },
    { id: 'A-R5-5', sprite: 'cl-capoeirista', ...g.p('5'), dir: 's', treinador: 'A-R5-5', visao: 2 },
    { id: 'A-R5-6', sprite: 'cl-garimpeiro', ...g.p('6'), dir: 'l', treinador: 'A-R5-6', visao: 4 },
    { id: 'A-R5-7', sprite: 'cl-ferreiro', ...g.p('7'), dir: 'n', mov: 'olhar', treinador: 'A-R5-7', visao: 2 },
  ],
  itens: [
    { ...g.p('k'), item: 'folha-ancestral', flag: 'item:A-R5:balcao' },
    { ...g.p('y'), item: 'pt-34', flag: 'item:A-R5:cofre' },
    { ...g.p('n'), item: 'pedra-mare', flag: 'item:A-R5:acude' },
    { x: 3, y: 3, item: 'garrafada', qtd: 2, flag: 'item:A-R5:oeste' },
    { x: 37, y: 26, item: 'cuia-trancada', qtd: 3, flag: 'item:A-R5:baixada' },
    { x: 83, y: 3, item: 'engrenagem-velha', flag: 'item:A-R5:leste' },
    { x: 22, y: 20, item: 'jabuticaba', qtd: 2, oculto: true, flag: 'item:A-R5:margem' },
    { x: 55, y: 26, item: 'pepita', oculto: true, flag: 'item:A-R5:sul' },
  ],
  habitats: [
    {
      metodo: 'grama', taxa: 0.1,
      dia: [{ e: 53, nv: [30, 33], peso: 28 }, { e: 65, nv: [30, 33], peso: 27 }, { e: 11, nv: [30, 33], peso: 20 }, { e: 99, nv: [31, 34], peso: 25 }],
      noite: [{ e: 59, nv: [24, 25], peso: 30 }, { e: 65, nv: [30, 33], peso: 30 }, { e: 69, nv: [30, 31], peso: 15 }, { e: 53, nv: [30, 33], peso: 25 }],
      camadas: [{
        apos: 8,
        dia: [{ e: 53, nv: [36, 40], peso: 22 }, { e: 65, nv: [34, 35], peso: 20 }, { e: 14, nv: [37, 40], peso: 20 }, { e: 11, nv: [32, 33], peso: 18 }, { e: 99, nv: [34, 35], peso: 20 }],
        noite: [{ e: 21, nv: [37, 40], peso: 25 }, { e: 59, nv: [24, 25], peso: 25 }, { e: 60, nv: [37, 40], peso: 20 }, { e: 69, nv: [30, 31], peso: 15 }, { e: 70, nv: [38, 41], peso: 15 }],
      }],
    },
    { metodo: 'arvore', todos: [{ e: 61, nv: [30, 33], peso: 100 }], noite: [{ e: 169, nv: [30, 33], peso: 60 }, { e: 61, nv: [30, 33], peso: 40 }] },
    { metodo: 'rocha', todos: [{ e: 165, nv: [28, 29], peso: 50 }, { e: 163, nv: [30, 33], peso: 50 }] },
    { metodo: 'agua', taxa: 0.08, todos: [{ e: 75, nv: [28, 29], peso: 50 }, { e: 113, nv: [28, 29], peso: 50 }] },
    { metodo: 'pesca-velha', todos: [{ e: 37, nv: [14, 18], peso: 100 }] },
    { metodo: 'pesca-boa', todos: [{ e: 113, nv: [27, 29], peso: 60 }, { e: 37, nv: [27, 29], peso: 40 }] },
  ],
};
export default enfeitar(zona);
