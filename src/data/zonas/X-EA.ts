import type { ZonaDef } from '../../core/tipos';

/**
 * X-EA · Encontro das Águas — zona secreta do pós-jogo (spec 6.5, missão "O Encontro das Águas", lendário 181 Galo-Manaó).
 * Um rio largo onde uma água escura (oeste) e uma água barrenta (leste) correm lado a lado sem se misturar, como o rio
 * Negro e o Solimões diante de Manaus. Só se chega pela canoa do Seu Tarumã, em Porto Sereia (A4), depois de levar a ele
 * os dois frascos. Ao sul, a praia de desembarque (linhas 43–47); ao norte, a ilhota de pedra onde o Galo-Manaó dança.
 * Quebra-cabeça de correnteza (src/world/mecanicas/x-ea.ts): entre as linhas 12 e 40 só se rema NA LINHA DO ENCONTRO
 * — tile de água barrenta (`~`) que encosta (inclusive na diagonal) na água escura (`d`). Pisar na água escura ou se
 * afastar dela devolve a canoa ao último remanso. As margens dessa faixa são mata fechada (`T`): não há atalho a pé.
 * As duas cores de água são assadas: tools/scenery/exterior/aguas.ts lê `MARGEM_ESCURA` e troca a rampa da água de cada lado.
 * Grade gerada por regras escritas à mão (nenhum sorteio): `MARGEM_ESCURA[y]` é a primeira coluna barrenta da linha y;
 * `RECORTE_OESTE`/`RECORTE_LESTE` recortam a mata de várzea e `CARIMBOS` põe ilhas e praias (sempre a 2+ tiles da linha do
 * encontro, e nunca encostadas nas margens a pé: dentro da faixa não pode haver atalho por terra).
 */
export const LARG = 36, ALT = 50;
/** faixa do quebra-cabeça (linhas inclusive) */
export const FAIXA: [number, number] = [12, 40];
/** primeira coluna de água barrenta em cada linha (à esquerda dela, de x = 3 em diante, a água é escura) */
const TRECHOS: [number, number, number][] = [
  // [linha de cima, linha de baixo, coluna]
  [0, 15, 18], [16, 19, 19], [20, 23, 23], [24, 27, 20], [28, 31, 16], [32, 35, 19], [36, 49, 17],
];
export const MARGEM_ESCURA: number[] = Array.from({ length: ALT }, (_, y) => TRECHOS.find(([a, b]) => y >= a && y <= b)![2]);
/** ilhota de pedra (norte): retângulo x 11..25, y 1..10; arena por dentro; vão de entrada em x 17..19 na linha 9 */
export const ILHOTA = { x0: 11, x1: 25, y0: 1, y1: 10 };
/** tile da entrada da arena (o jogador para aqui para assistir à dança) e onde o Galo-Manaó dança */
export const ENTRADA_ARENA: [number, number] = [18, 8];
export const PALCO_GALO: [number, number] = [18, 4];
/** remansos (pontos de retorno da canoa) na linha do encontro */
export const REMANSOS: [number, number][] = [[17, 41], [19, 32], [23, 21]];
/** chegada pela canoa do Seu Tarumã (praia sul) */
export const CHEGADA: [number, number] = [18, 45];

/** quantos tiles a mata avança rio adentro em cada linha da faixa (a partir de y = 12) */
const RECORTE_OESTE = [2, 3, 4, 3, 1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 3, 4, 5, 3, 2, 1, 0, 0, 0, 0, 0, 1, 2, 2];
const RECORTE_LESTE = [1, 0, 0, 0, 0, 0, 1, 3, 4, 3, 2, 3, 4, 4, 2, 1, 0, 0, 0, 0, 0, 0, 1, 2, 4, 5, 4, 2, 1];
/** carimbos escritos à mão sobre o rio: [x, y do canto, linhas]; `_` = fica o que estava */
const CARIMBOS: [number, number, string[]][] = [
  // ilha final: mata em volta, paredão ao fundo, praia em meia-lua
  [9, 1, ['__TTTTTTTTTTTTTTT__', '_bT#############Tb_', '__#T,,.,...,.,,T#__', '_;T,,.,,...,,.,,T;_', ';bT,.,:::::::,.,Tb;', '_;T,.,:::::::,.,T;_', '_;b.,,:::::::,,.b;_', ';,T,.,,:::::,,.,T,;', '_;b####b:::b####b;_', '__;;,;;;;;;;;;,;;__', '____;;_________;;_']],
  // ilhas de várzea (água escura)
  [5, 20, ['__;;;__', '_;,T,;_', ';,TbT,;', ';T.,T;_', '_;,b;__', '__;;___']],
  [7, 34, ['_;;;_', ';,T,;', ';TbT;', '_;,;_']],
  [10, 15, ['_b_', 'bTb']],
  [12, 29, ['b']], [5, 31, ['T_', '_b']], [9, 27, ['T']], [11, 38, ['b_', '_T']], [6, 17, ['T']], [4, 24, ['b']],
  // ilhas da água barrenta
  [26, 13, ['_;;;;_', ';,T.,;', ';TbTT;', ';.,b;_', '_;;;__']],
  [25, 29, ['__;;;__', '_;T,T;_', ';,TbT,;', ';b,T.;_', '_;;;;__']],
  [23, 34, ['b']], [28, 21, ['T']], [30, 26, ['b_', '_T']], [22, 37, ['T']], [23, 37, ['b']], [29, 8, ['_b_', 'bTb']], [31, 34, ['b']],
  // praia de desembarque
  [3, 41, ['T____________________________T', 'T____________________________T']],
  [4, 43, [
    ';;;;;;;;;;;;;;;;;;;;;;;;;;;;',
    ',;;b;;;;;;;;;;;;;;;;;;;;;;,,',
    '.,,;;;;;;;;;:::::;;;;;;;,,.,',
    '..,.,;;;,;;;;;;;;;,;;;,..,..',
    'TT.,.T,..,;;;;;;;,..,T.,.TTT']],
];
const GRADE: string[][] = Array.from({ length: ALT }, (_, y) => Array.from({ length: LARG }, (_, x) => {
  if (y === 0 || y >= 48 || x <= 1 || x >= LARG - 2) return 'T';
  if (y >= 43) return x <= 3 || x >= LARG - 4 ? 'T' : ';';
  if (x === 2 || x === LARG - 3) return y >= FAIXA[0] && y <= FAIXA[1] ? 'T' : ';';
  if (y >= FAIXA[0] && y <= FAIXA[1]) {
    const o = RECORTE_OESTE[y - FAIXA[0]], l = RECORTE_LESTE[y - FAIXA[0]];
    if (x < 3 + o) return x === 2 + o && y % 2 ? 'b' : 'T';
    if (x > LARG - 4 - l) return x === LARG - 3 - l && y % 2 ? 'b' : 'T';
  }
  return '~';
}));
for (const [cx, cy, linhas] of CARIMBOS) linhas.forEach((l, j) => [...l].forEach((c, i) => { if (c !== '_' && GRADE[cy + j]?.[cx + i] !== undefined) GRADE[cy + j][cx + i] = c; }));

/** vitórias-régias grandes (bloqueiam o barco: sempre longe da linha) e as pequenas, que boiam por onde ele passa */
const REGIAS: [number, number, boolean?][] = [[12, 20, true], [14, 23], [4, 28, true], [12, 33], [5, 39, true], [13, 26, true], [8, 13], [3, 9, true], [6, 5], [7, 8, true], [28, 26], [22, 31, true], [27, 38, true], [27, 11], [28, 5, true], [31, 7], [23, 17], [29, 34], [13, 37]];
const FOLHAS: [number, number][] = [[14, 21], [11, 18], [12, 23], [15, 25], [6, 29], [10, 32], [8, 39], [13, 34], [7, 10], [5, 7], [9, 14], [26, 26], [24, 32], [26, 38], [29, 36], [30, 11], [30, 5], [25, 18], [15, 13], [14, 40], [21, 40], [6, 42], [28, 42], [21, 12], [14, 17]];

const zona: ZonaDef = {
  id: 'X-EA', nome: 'Encontro das Águas', mapa: 'A', tipo: 'agua', tileset: 'mata', musica: 'agua', arena: 'mangue', passo: 17,
  mapaChars: GRADE.map((l) => l.join('')),
  objetos: [
    // ilha final: o altar das duas águas, com um cristal de cada rio e o medalhão bicolor onde o Galo-Manaó dança
    { o: 'altar', x: 17, y: 3, cor: 'ouro' }, { o: 'medalhao', x: 16, y: 8, cor: 'aguas' },
    { o: 'totem', x: 13, y: 4 }, { o: 'totem', x: 23, y: 4 }, { o: 'cristal', x: 15, y: 3, cor: 'mar' }, { o: 'cristal', x: 21, y: 3, cor: 'pampa' },
    { o: 'estandarte', x: 14, y: 3, cor: 'mar' }, { o: 'estandarte', x: 22, y: 3, cor: 'pampa' }, { o: 'braseiro', x: 14, y: 8, cor: 'mar' }, { o: 'braseiro', x: 22, y: 8, cor: 'brasa' },
    { o: 'coluna', x: 16, y: 10 }, { o: 'coluna', x: 20, y: 10 }, { o: 'bromelia', x: 13, y: 7 }, { o: 'bromelia', x: 23, y: 7 }, { o: 'canoa', x: 22, y: 10 },
    // praia
    { o: 'canoa', x: 13, y: 44 }, { o: 'canoa', x: 9, y: 43 }, { o: 'fogueira', x: 15, y: 45 }, { o: 'tronco-caido', x: 11, y: 45 }, { o: 'coqueiro', x: 8, y: 45 }, { o: 'coqueiro', x: 27, y: 45 }, { o: 'buriti', x: 25, y: 46 }, { o: 'cuieira', x: 7, y: 46, cor: 'amarela' },
    { o: 'jangada', x: 25, y: 42 }, { o: 'barco', x: 6, y: 41 },
    ...REGIAS.map(([x, y, flor]) => ({ o: 'vitoria-regia', x, y, ...(flor ? { flor } : {}) })),
    ...FOLHAS.map(([x, y]) => ({ o: 'vitorias-pequenas', x, y })),
    { o: 'placa', x: 23, y: 44, texto: 'ENCONTRO DAS ÁGUAS\nÁgua escura de um lado, barrenta do outro. Elas correm juntas por léguas e não se misturam.\nQuem rema na linha do encontro chega à ilhota. Quem se distrai, volta para a praia.' },
  ],
  warps: [],
  npcs: [
    { id: 'xea-taruma', sprite: 'seu-taruma', x: 20, y: 44, dir: 's', script: 'vis-taruma-volta' },
  ],
};
export default zona;
