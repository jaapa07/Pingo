import type { ZonaDef } from '../../core/tipos';
import { grade } from './_a2-grade';

/**
 * A-MT Monte Tupã (área de retorno, passo 16): a trilha sai do norte de Vila Ferrugem. O guardião Abaeté só abre a
 * passagem com 15 insígnias. Antes do portão não há capim nem treinador (o Pico-Fino, nível 57–58, espera logo depois dele):
 * quem chega com 6 insígnias só encontra a placa e o guardião. Depois, na ordem: o paredão da trepadeira (Escalar), a gruta escura por dentro do monte
 * (Lampião, zona `A-MT-gruta`) e o lago do platô, de onde só se sobe pela cascata (Cachoeira). No alto, a leste fica
 * a Aldeia Tupã; ao norte, a trilha do Pico Pingorama (16 insígnias).
 */
const g = grade('A-MT', 40, [
  '##########|##########|##########|##########',
  '##########|##########|##########|##########',
  '##########|##########|P#########|##########',
  '####..,...|....,.....|:.T.......|...b..####',
  '###.."""".|.....T.b..|:...."""".|.,.....###',
  '##..""""""|..t.......|:...""""""|........##',
  '##..."""".|......,...|:...."""".|.....6..##',
  '##...,....|..........|::::::::::|:::::::::E',
  '###.....b.|...~~~~~~.|...,......|....,..###',
  '####....~~|~~~~~~~~~~|~~~.T..,..|......####',
  '#####.~~~~|~~~~~~~~~~|~~~~~b....|.....#####',
  '######~~~~|~~~~~~~~~~|~~~~~~..,.|....######',
  '#.T####~~~|~~~~~~~~~~|~~~~~~#...|...####Tb#',
  '#,TT######|#~~~~~~~~~|~~~~######|######,T,#',
  '#T,.T#####|###wwww###|##########|#####TT.T#',
  '##TT.T####|###wwww###|########.T|,TTbTT.T##',
  '##TT,T####|##~~~~~~##|########,T|TbTT.TTT##',
  '##TbT####.|.~~~~~~~~.|.....####,|.TbT,.Tb##',
  '#,TTb###.,|.~~~~~~~~.|...b,.####|T.T,TTbTT#',
  '#T.TT##...|.~~~~~~~~.|......,###|T,TTbTT.T#',
  '##T,T##.tb|..~~~~~~..|..""""..##|bT,.TbT,##',
  '##.T,##...|,..~~~~...|."""""".##|TbTT.T,T##',
  '##b.T###..|..........|,"""""".##|TTTT##Tb##',
  '###TT####.|T.........|..""""..##|##########',
  '##########|##....####|###.G.####|##########',
  '##########|######wwww|##########|##########',
  '###T..TT.,|T###~~~~~~|####T.,TT.|T..T.,T###',
  '##TT.,.T..|b###~~~~~~|~###.T..,.|b,.T..TT##',
  '#TT.b,..T.|,.~~~~~~~~|~.,.T..T.,|.T.,.T.T##',
  '#T.,.T.b..|,~~~~~~~~~|~~.,.b.,..|T..b.,.TT#',
  '##T..,.T.,|.~~~~~~~~~|~~~~~~~~~~|,.T..T.T##',
  '##########|##wwww####|####wwww##|##########',
  '#TT,.T.b.,|.~~~~~,.T.|.b.~~~~~~.|,T..b.TT##',
  '#T..b.,T..|~~~~~~~.,.|T.~~~~~~~.|.,.T.,.TT#',
  '##T,..T.,.|~~~~~~~~~~|~~~~~~~~~.|T.,..T.T##',
  '#TT.T..b.,|.~~~~~~~~~|~~~~~~~~.,|..T.b.TT##',
  '##T..,T.T.|,..~~~~~~~|~~~~~~.,.T|.T..,T.T##',
  '###TTT..T.|T.,T..~~~~|~~~..TT.,T|.T.TTTT###',
  '##########|##########|##########|##########',
  '##########|##########|##########|##########',
  '##########|##########|###.J.####|##########',
  '######...b|..........|.b.....,..|...####bT#',
  '#####...,T|...""""...|...;;4...T|,...###TT#',
  '####..t...|.;""""""..|...,;;....|.b...##.T#',
  '####...,..|...""""...|..........|..i..##,.#',
  '####eee###|##########|##########|#######TT#',
  '####...###|##########|##########|#######bT#',
  '###.......|,......b.T|......###T|,TTbT,.Tb#',
  '###..,""""|...;;..,..|..3.T..##.|T,TTbTT.T#',
  '###...""""|....t;....|....,..##b|.T.TTTT,##',
  '####......|..........|,.b...###T|TTT,TTbT##',
  '#####.b...|...2....;;|.....####b|TT.T,TTb##',
  '######..,.|....1...;;|....####T,|bTb.T.TT##',
  '########..|..........|:.#####T.T|TTTTTT,TT#',
  '##########|##########|X#####T.T,|TTbTT.T,T#',
  '########.b|T.,...,;..|:..###TTTT|,T,bTb.T##',
  '#######..,|......a.;;|:.;b##.T##|T.TT##TT##',
  '#######..b|,.T.b.,...|:...######|##########',
  '########..|..........|:..#######|##########',
  '##########|##########|S#########|##########',
], { P: ':', E: ':', X: ':', S: ':', G: '+', J: '+' });
const X = g.p('X');
const zona: ZonaDef = {
  id: 'A-MT', nome: 'Monte Tupã', mapa: 'A', tipo: 'rota', tileset: 'pico', musica: 'pico', arena: 'pico', passo: 16,
  mapaChars: g.mapa,
  objetos: [
    { o: 'placa', ...g.p('a'), texto: 'MONTE TUPÃ — trilha da Aldeia.\nLeve: quem escale, quem ilumine, quem suba cascata. E juízo, que no alto não se vende.' },
    { o: 'totem', x: 18, y: 55 }, { o: 'totem', x: 22, y: 53 }, { o: 'totem', x: 19, y: 3 }, { o: 'totem', x: 37, y: 6 },
    { o: 'pedra-grande', x: 12, y: 49 }, { o: 'pedra-grande', x: 30, y: 43 }, { o: 'bromelia', x: 9, y: 19 }, { o: 'bromelia', x: 30, y: 9 },
    // portão de Abaeté: estandartes do céu e fogo azul na subida
    { o: 'estandarte', x: 19, y: 53, cor: 'ceu' }, { o: 'estandarte', x: 21, y: 53, cor: 'ceu' }, { o: 'braseiro', x: 18, y: 58, cor: 'ceu' }, { o: 'braseiro', x: 22, y: 58, cor: 'ceu' }, { o: 'coluna', x: 13, y: 56, quebrada: true },
    // ruínas da trilha velha, cristais de gelo e ninhos nos degraus
    { o: 'coluna', x: 10, y: 50, quebrada: true }, { o: 'cristal', x: 8, y: 50, cor: 'ceu' }, { o: 'cristal', x: 23, y: 51, cor: 'ceu' }, { o: 'tronco-caido', x: 24, y: 50 }, { o: 'ninho', x: 22, y: 47 }, { o: 'nevoa-baixa', x: 18, y: 49, cor: 'ceu' }, { o: 'nevoa-baixa', x: 9, y: 53, cor: 'ceu' },
    { o: 'coluna', x: 22, y: 41 }, { o: 'coluna', x: 26, y: 41 }, { o: 'cristal', x: 28, y: 44, cor: 'ceu' }, { o: 'cristal', x: 10, y: 44, cor: 'ceu' }, { o: 'ninho', x: 32, y: 42 }, { o: 'nevoa-baixa', x: 17, y: 43, cor: 'ceu' }, { o: 'nevoa-baixa', x: 28, y: 43, cor: 'ceu' },
    // bacia do lago
    { o: 'cristal', x: 8, y: 22, cor: 'ceu' }, { o: 'cristal', x: 21, y: 18, cor: 'ceu' }, { o: 'tronco-caido', x: 23, y: 19 }, { o: 'nevoa-baixa', x: 12, y: 18, cor: 'ceu' }, { o: 'nevoa-baixa', x: 16, y: 21, cor: 'ceu' },
    // alto do monte: altar do Trovão entre cristais
    { o: 'altar', x: 31, y: 10, cor: 'ceu' }, { o: 'cristal', x: 29, y: 10, cor: 'pampa' }, { o: 'cristal', x: 35, y: 9, cor: 'pampa' }, { o: 'estandarte', x: 21, y: 5, cor: 'ceu' }, { o: 'estandarte', x: 19, y: 5, cor: 'ceu' }, { o: 'coluna', x: 23, y: 6, quebrada: true }, { o: 'coluna', x: 34, y: 4, quebrada: true }, { o: 'nevoa-baixa', x: 10, y: 10, cor: 'ceu' }, { o: 'nevoa-baixa', x: 19, y: 11, cor: 'ceu' }, { o: 'nevoa-baixa', x: 13, y: 29, cor: 'ceu' }, { o: 'nevoa-baixa', x: 20, y: 34, cor: 'ceu' },
  ],
  warps: [
    { ...g.p('S'), para: { zona: 'A8', x: 36, y: 1, dir: 's' }, tipo: 'borda' },
    { ...g.p('J'), para: { zona: 'A-MT-gruta', x: 14, y: 15, dir: 'n' }, tipo: 'caverna' },
    { ...g.p('G'), para: { zona: 'A-MT-gruta', x: 14, y: 2, dir: 's' }, tipo: 'caverna' },
    { ...g.p('E'), para: { zona: 'A9', x: 1, y: 15, dir: 'l' }, tipo: 'borda' },
    { ...g.p('P'), para: { zona: 'PP', x: 6, y: 52, dir: 'n' }, tipo: 'borda', requer: 'insignias:16', recusa: 'A trilha do Pico Pingorama some dentro de uma nuvem parada.\nDizem que ela só se abre para quem carrega as dezesseis insígnias.' },
  ],
  portoes: [{ ...X, requer: 'insignias:15', fala: 'O guardião Abaeté estende o cajado e fecha a trilha sem dizer palavra.\nFale com ele.' }],
  npcs: [
    { id: 'mt-guardiao', sprite: 'cl-vaqueiro', x: X.x + 1, y: X.y + 1, dir: 'o', script: 'a2-mt-guardiao' },
    { id: 'mt-andarilha', sprite: 'npc-mulher-3', x: 12, y: 22, mov: 'olhar', fala: ['Do lago para cima só existe um caminho: a cascata. A pé, o monte não dá passagem.', 'Lá no alto o ar é fino e o trovão mora perto. Dá para ouvir ele bocejar.'] },
    { id: 'mt-menino', sprite: 'cl-crianca-m', x: 30, y: 6, mov: 'vagar', fala: ['Para lá é a Aldeia Tupã! Eu moro lá. Aqui é o meu quintal. É um quintal bem alto.', 'A trilha do norte vai para o Pico Pingorama. Meu avô diz que lá em cima moram os Guardiões de verdade.'] },
    { id: 'A-MT-1', sprite: 'cl-montanhista', ...g.p('1'), dir: 'l', treinador: 'A-MT-1', visao: 4 },
    { id: 'A-MT-2', sprite: 'cl-observadora', ...g.p('2'), dir: 'l', mov: 'olhar', treinador: 'A-MT-2', visao: 4 },
    { id: 'A-MT-3', sprite: 'cl-capoeirista', ...g.p('3'), dir: 'o', treinador: 'A-MT-3', visao: 4 },
    { id: 'A-MT-4', sprite: 'cl-biologa', ...g.p('4'), dir: 'o', treinador: 'A-MT-4', visao: 4 },
    { id: 'A-MT-6', sprite: 'cl-mateira', ...g.p('6'), dir: 's', treinador: 'A-MT-6', visao: 1 },
  ],
  itens: [
    { ...g.p('i'), item: 'pt-48', flag: 'item:A-MT:plato' },
    { x: 4, y: 50, item: 'elixir-andiroba', qtd: 2, flag: 'item:A-MT:base' },
    { x: 13, y: 24, item: 'cuia-ouro', qtd: 2, flag: 'item:A-MT:lago' },
    { x: 33, y: 11, item: 'folha-ancestral', flag: 'item:A-MT:alto' },
    { x: 5, y: 8, item: 'pepita', oculto: true, flag: 'item:A-MT:margem' },
    { x: 27, y: 22, item: 'rapadura', oculto: true, flag: 'item:A-MT:capim' },
  ],
  habitats: [
    {
      metodo: 'grama', taxa: 0.1,
      todos: [{ e: 168, nv: [66, 69], peso: 30 }, { e: 166, nv: [66, 69], peso: 25 }, { e: 109, nv: [66, 67], peso: 15 }, { e: 110, nv: [68, 70], peso: 10 }, { e: 156, nv: [67, 70], peso: 10 }, { e: 66, nv: [66, 69], peso: 10 }],
      noite: [{ e: 168, nv: [66, 69], peso: 28 }, { e: 166, nv: [66, 69], peso: 24 }, { e: 139, nv: [66, 67], peso: 14 }, { e: 140, nv: [68, 70], peso: 10 }, { e: 109, nv: [66, 67], peso: 12 }, { e: 156, nv: [67, 70], peso: 12 }],
    },
    { metodo: 'arvore', dia: [{ e: 62, nv: [66, 69], peso: 80 }, { e: 68, nv: [67, 70], peso: 20 }], noite: [{ e: 62, nv: [66, 69], peso: 60 }, { e: 172, nv: [67, 70], peso: 40 }] },
    { metodo: 'agua', taxa: 0.08, todos: [{ e: 76, nv: [66, 69], peso: 45 }, { e: 168, nv: [66, 69], peso: 30 }, { e: 74, nv: [66, 69], peso: 25 }] },
    { metodo: 'pesca-velha', todos: [{ e: 37, nv: [14, 18], peso: 100 }] },
    { metodo: 'pesca-boa', todos: [{ e: 114, nv: [65, 68], peso: 60 }, { e: 38, nv: [65, 68], peso: 40 }] },
    { metodo: 'pesca-mestra', todos: [{ e: 38, nv: [67, 70], peso: 60 }, { e: 112, nv: [67, 70], peso: 40 }] },
  ],
};
export default zona;
