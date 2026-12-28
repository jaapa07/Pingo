import type { ZonaDef } from '../../core/tipos';
import { grade, saidas, gente, placa } from './_b2n-lib';
import { CATALOGO_EXTERIOR } from '../catalogo-objetos';

/**
 * PP-conselho · Salão do Conselho dos Guardiões (Pico Pingorama). De baixo para cima: o vestíbulo (porta do Cume), a
 * sala de espera, as cinco salas em fila — Guardiã do Mar Iara Costa (Rio/Encanto), Guardião da Mata Cauã (Mata/Inseto),
 * Guardiã do Céu Jandaia (Vento/Trovão), Guardião da Terra Moacir (Terra/Pedra/Ferro) e o Guardião-Mor Arandu — e, no
 * alto, a Sala da Memória (créditos).
 * Regras (src/data/eventos/conselho.ts): quem cruza a porta da sala de espera não volta (`conselho-em-curso`); cada porta
 * seguinte só abre com a vitória anterior (`conselho-1`…`conselho-4`); dentro, só se cura com itens; a derrota leva de
 * volta ao Portão dos Guardiões e zera a sequência. Depois do Conselho a sala reabre para revanches (o andarilho do Cume
 * volta a cada nova vitória).
 */
export const CONSELHO_VESTIBULO: [number, number] = [15, 55];
const g = grade('PP-conselho', [
  'TT###########################T',
  'TT.ggg##++++++++++++++###ggg.T',
  'T.,gggg#++++++++++++++##gggg,.',
  'TT.gggg#++++++++++++++##gggg.T',
  'TTT.ggg#++++++++++++++##ggg.TT',
  '####ggg########Q########ggg###',
  'TT.,ggg#..+++++++++++..#ggg,.T',
  'T.b.ggg#.+++++++++++++.#ggg.b.',
  'TT..~gg#.++++++5++++++.#gg~..T',
  'TTb,~~g#+++++++++++++++#g~~,bT',
  'T...g~g#.+++++++++++++.#g~g...',
  'TT,.ggg#.+++++++++++++.#ggg.,T',
  'TTT.ggg#..+++++++++++..#ggg.TT',
  '####ggg########O########ggg###',
  'TT.,ggg#;;;;;;;+;;;;;;;#ggg,.T',
  'T.b.ggg#;l;;;;;4;;;;;l;#ggg.b.',
  'TT..g~g#ll;;;;;;;;;;;ll#g~g..T',
  'TTb,~~g#ll;;;;;;;;;;;ll#g~~,bT',
  'T...~gg#;l;;;;;;;;;;;l;#gg~...',
  'TT,.ggg#;;;;;;;+;;;;;;;#ggg.,T',
  'TTT.ggg#;;;;;;;+;;;;;;;#ggg.TT',
  '####ggg########N########ggg###',
  'TT.,ggg#+++++++:+++++++#ggg,.T',
  'T.b.ggg#++.++++3++++.++#ggg.b.',
  'TT..~gg#+..++++.++++..+#gg~..T',
  'TTb,~~g#..,.+++++++.,..#g~~,bT',
  'T...ggg#+..++++.++++..+#ggg...',
  'TT,.ggg#++.++++:++++.++#ggg.,T',
  'TTT.ggg#.++.+++:+++.++.#ggg.TT',
  '####ggg########L########ggg###',
  'TT.,ggg#""...........""#ggg,.T',
  'T.b.ggg#"T"....2...."T"#ggg.b.',
  'TT..g~g#"".",.....,".""#g~g..T',
  'TTb,~~g#"....,...,...."#g~~,bT',
  'T...~~g#.T"..,...,.."T.#g~~...',
  'TT,.~gg#""."...:...".""#gg~.,T',
  'TTT.ggg#.......:.......#ggg.TT',
  '####ggg########K########ggg###',
  'TT.,ggg#;~~;;;;;;;;;~~;#ggg,.T',
  'T.b.ggg#;~~~;;;1;;;~~~;#ggg.b.',
  'TT..ggg#;~~~;;;;;;;~~~;#ggg..T',
  'TTb,~gg#;~~~;;;;;;;~~~;#gg~,bT',
  'T...~~g#;~~;;;;;;;;;~~;#g~~...',
  'TT,.g~g#;;;;;;;:;;;;;;;#g~g.,T',
  'TTT.ggg#;;;;;;;:;;;;;;;#ggg.TT',
  '####ggg########J########ggg###',
  'TT.,ggg###+++++++++++###ggg,.T',
  'T.b.ggg###++++A++++++###ggg.b.',
  'TT..~~g###+++++++++++###g~~..T',
  'TTb,~~g###+++++++++++###g~~,bT',
  'T...ggg###+++++++++++###ggg...',
  '####ggg########G########ggg###',
  'TT.,gggg###+++++++++##gggg.,TT',
  'T.b.ggggg##+F+++++++##ggggb..T',
  'TT..ggggg##+++++++++##gggg.,TT',
  'TTT.,gggg##+++++++++##ggg.,TTT',
  'TTTT###########DD########TTTTT',
], {
  Q: ':', O: ':', N: ':', L: ':', K: ':', J: ':', G: ':', D: ':', A: '+', F: '+',
  '1': ';', '2': '.', '3': '.', '4': ';', '5': '+',
});
/** par simétrico em volta do eixo das portas (x = 15): o da esquerda em (x, y) e o espelho do outro lado */
const par = (o: string, x: number, y: number, extra: Record<string, unknown> = {}) => [{ o, x, y, ...extra }, { o, x: 31 - x - (CATALOGO_EXTERIOR[o]?.w ?? 1), y, ...extra }];
/** uma linha de tapete no eixo das portas */
const tapete = (y: number, cor: string, ponta?: 'n' | 's') => ({ o: 'passadeira', x: 14, y, cor, ...(ponta ? { ponta } : {}) });
const porta = (m: string, requer: string, fala: string) => { const [x, y] = g.p(m); return { x, y, requer, fala }; };
const placas = [placa(g, 'F', 'SALÃO DO CONSELHO DOS GUARDIÕES\n1. Entrou, não volta.  2. Cinco lutas seguidas.  3. Cura só pela mochila.\n4. Perdeu, desce ao Portão.  5. Ganhou, sobe à Memória.')];
const zona: ZonaDef = {
  id: 'PP-conselho', nome: 'Salão do Conselho', mapa: 'PP', tipo: 'dungeon', tileset: 'pico', musica: 'pico', arena: 'pico', passo: 17,
  mapaChars: g.mapa,
  objetos: [
    // Sala da Memória (centro em x = 14, onde o jogador chega)
    ...[9, 19].map((x) => ({ o: 'estatua', x, y: 3, texto: ['Uma estátua de Guardião com os olhos fechados. Na base, o nome de quem venceu o Conselho há cem anos.'] })),
    { o: 'totem', x: 14, y: 2, texto: ['O Marco da Memória: um tronco de pau-brasil entalhado com os nomes de todos que já subiram até aqui. Há espaço para mais um.'] },
    { o: 'passadeira', x: 13, y: 3, cor: 'ouro', ponta: 'n' }, { o: 'passadeira', x: 13, y: 4, cor: 'ouro' }, { o: 'cristal', x: 13, y: 1, cor: 'ceu' }, { o: 'cristal', x: 15, y: 1, cor: 'ceu' },
    { o: 'estandarte', x: 11, y: 1, cor: 'ouro' }, { o: 'estandarte', x: 17, y: 1, cor: 'ouro' }, { o: 'braseiro', x: 11, y: 4, cor: 'ceu' }, { o: 'braseiro', x: 17, y: 4, cor: 'ceu' },
    // Guardião-Mor: colunata aberta para a neve, totens e fogo azul
    { o: 'medalhao', x: 13, y: 10, cor: 'ouro' }, tapete(11, 'ouro'), tapete(12, 'ouro', 's'), ...par('estandarte', 13, 6, { cor: 'ouro' }), ...par('estandarte', 9, 6, { cor: 'ceu' }),
    ...par('coluna', 11, 7), ...par('coluna', 11, 10), ...par('coluna', 11, 12), ...par('braseiro', 12, 8, { cor: 'ceu' }), ...par('totem', 9, 8), ...par('totem', 9, 11),
    // Guardião da Terra: matacões, basalto e cristais de rocha
    { o: 'medalhao', x: 13, y: 19, cor: 'terra' }, ...par('estandarte', 13, 14, { cor: 'terra' }), ...par('basalto', 9, 14), ...par('pedra-grande', 9, 18), ...par('cristal', 11, 16, { cor: 'terra' }), ...par('cristal', 11, 20, { cor: 'pampa' }), ...par('braseiro', 12, 15, { cor: 'brasa' }),
    // Guardiã do Céu: ruínas no vento, nuvens rentes ao chão e birutas de pano
    { o: 'medalhao', x: 13, y: 26, cor: 'ceu' }, ...par('estandarte', 13, 22, { cor: 'ceu' }), ...par('estandarte', 10, 22, { cor: 'ceu' }), ...par('estandarte', 9, 26, { cor: 'ceu' }), ...par('coluna', 11, 24), ...par('coluna', 11, 27, { quebrada: true }),
    ...par('cristal', 9, 24, { cor: 'ceu' }), ...par('ninho', 10, 28), ...[[8, 27], [10, 23], [9, 28], [4, 24], [4, 28], [4, 11], [4, 19], [4, 36]].flatMap(([x, y]) => par('nevoa-baixa', x, y, { cor: 'ceu' })), ...par('cristal', 12, 28, { cor: 'pampa' }),
    // Guardião da Mata: um pedaço de floresta dentro da pedra
    { o: 'medalhao', x: 13, y: 34, cor: 'mata' }, ...par('estandarte', 13, 30, { cor: 'mata' }), ...par('araucaria', 11, 31), ...par('bromelia', 11, 34), ...par('tronco-caido', 9, 36), ...par('cristal', 12, 36, { cor: 'mata' }),
    // Guardiã do Mar: lagoas, corais e conchas
    { o: 'medalhao', x: 13, y: 42, cor: 'mar' }, tapete(43, 'mar'), tapete(44, 'mar', 's'), ...par('estandarte', 12, 38, { cor: 'mar' }), ...par('coral', 11, 40), ...par('coral', 10, 42, { cor: 'nevoa' }), ...par('vitoria-regia', 9, 40, { flor: true }), ...par('concha', 10, 44),
    // sala de espera e vestíbulo
    ...par('banco', 11, 48), tapete(48, 'ouro', 'n'), tapete(49, 'ouro'), tapete(50, 'ouro'), { o: 'estandarte', x: 11, y: 46, cor: 'mar' }, { o: 'estandarte', x: 13, y: 46, cor: 'mata' }, { o: 'estandarte', x: 17, y: 46, cor: 'ceu' }, { o: 'estandarte', x: 19, y: 46, cor: 'terra' }, ...par('coluna', 10, 50),
    tapete(52, 'ouro', 'n'), tapete(53, 'ouro'), tapete(54, 'ouro'), tapete(55, 'ouro', 's'), ...par('estandarte', 13, 52, { cor: 'ouro' }), ...par('coluna', 11, 55), ...par('estatua', 13, 55),
    // vales gelados dos dois lados
    ...[7, 16, 32, 40, 48].flatMap((y) => par('cristal', 3, y, { cor: 'ceu' })),
    ...placas.map((q) => q.objeto),
  ],
  placas: placas.map((q) => q.placa),
  warps: saidas(g, 'D', 'PP', 20, 7, 's', 'porta'),
  portoes: [
    porta('G', '!flag:conselho-em-curso', 'A porta da sala de espera fechou atrás de você. No Conselho só se anda para a frente.'),
    porta('K', 'flag:conselho-1', 'A porta só abre para quem vencer a Guardiã do Mar.'),
    porta('L', 'flag:conselho-2', 'A porta só abre para quem vencer o Guardião da Mata.'),
    porta('N', 'flag:conselho-3', 'A porta só abre para quem vencer a Guardiã do Céu.'),
    porta('O', 'flag:conselho-4', 'A porta só abre para quem vencer o Guardião da Terra. Do outro lado espera o Guardião-Mor.'),
    porta('Q', 'flag:conselho-memoria', 'A porta da Sala da Memória só se abre pelas mãos do Guardião-Mor.'),
  ],
  npcs: [
    gente(g, 'A', 'conselho-recepcao', 'npc-atendente-posto', 'Guardiã da Sala de Espera', { script: 'conselho-recepcao' }),
    gente(g, '1', 'guardia-iara', 'guardia-iara', 'Guardiã Iara Costa', { script: 'conselho-1' }),
    gente(g, '2', 'guardiao-caua', 'guardiao-caua', 'Guardião Cauã', { script: 'conselho-2' }),
    gente(g, '3', 'guardia-jandaia', 'guardia-jandaia', 'Guardiã Jandaia', { script: 'conselho-3' }),
    gente(g, '4', 'guardiao-moacir', 'guardiao-moacir', 'Guardião Moacir', { script: 'conselho-4' }),
    gente(g, '5', 'guardiao-arandu', 'guardiao-arandu', 'Guardião-Mor Arandu', { script: 'conselho-5' }),
  ],
  gatilhos: [{ x: 15, y: 52, script: 'conselho-entrada', se: '!flag:conselho-em-curso' }],
};
export default zona;
