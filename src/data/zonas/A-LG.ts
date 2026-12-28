import type { ZonaDef } from '../../core/tipos';
import { grade, obj, entrada, saidas, gente, placa } from './_a1-grade';
import { CATALOGO_EXTERIOR } from '../catalogo-objetos';

/**
 * A-LG · Platô da Liga — fim do mapa A. De baixo para cima: a subida, o Portão das Oito Insígnias, o terreiro (Posto,
 * Venda e seis Desafiantes que treinam ali: níveis 40–42, a ponte entre o 8º ginásio e os Mestres), a sala de espera e as cinco salas em fila: Mestra Maré, Ferreiro Brasa-Viva, Pajé Neblina, Domadora Pampa e
 * o Campeão Cacique Aracê. Lá no alto, o Hall da Fama.
 * Regras (eventos em src/data/eventos/liga.ts): quem cruza a porta da sala de espera não volta (`liga-em-curso` fecha a
 * porta atrás); cada porta seguinte só abre com a vitória anterior (`liga-1`…`liga-4`); não há cura lá dentro, só itens;
 * a derrota devolve ao terreiro e zera a sequência. Depois de `liga-vencida` a porta fica fechada (revanche pelo Rádio Cipó).
 */
export const LIGA_ENTRADA: [number, number] = [15, 55];
const g = grade('A-LG', [
  'TTTT#######################TTT',
  'TT.~~~~#++++++++++++++##~~~~.T',
  'T.,~~~~#++++++++++++++##~~~~,.',
  'TT.~~~~#++++++++++++++##~~~~.T',
  'TTT.~~~#++++++++++++++##~~~.TT',
  '####www########Q########www###',
  'TT.,~~~#+++++++++++++++#~~~,.T',
  'T.b.~~~#+++++++++++++++#~~~.b.',
  'TT..~~~#+~~++++5++++~~+#~~~..T',
  'TTb,~~~#+~~+++++++++~~+#~~~,bT',
  'T...~~~#+~~+++++++++~~+#~~~...',
  'TT,b~~~#+++++++++++++++#~~~b,T',
  'TTT.~~~#+++++++++++++++#~~~.TT',
  '####www########O########www###',
  'TT.,~~~#"".....:.....""#~~~,.T',
  'T.b.~~~#"ffff.;4;.ffff"#~~~.b.',
  'TT..~~~#.f....;;;....f.#~~~..T',
  'TTb,~~~#.f...;;;;;...f.#~~~,bT',
  'T...~~~#.f...;;;;;...f.#~~~...',
  'TT,b~~~#.ffff.;;;.ffff.#~~~b,T',
  'TTT.~~~#"".,..;;;..,.""#~~~.TT',
  '####www########N########www###',
  'TT.,~~~#ll.....:.....ll#~~~,.T',
  'T.b.~~~#lll...,3,...lll#~~~.b.',
  'TT..~~~#l~~.,.,:,.,.~~l#~~~..T',
  'TTb,~~~#l~~...,:,...~~l#~~~,bT',
  'T...~~~#lll..,.:.,..lll#~~~...',
  'TT,b~~~#ll.,...:...,.ll#~~~b,T',
  'TTT.~~~#.......:.......#~~~.TT',
  '####www########L########www###',
  'TT.,~~~#+++++++++++++++#~~~,.T',
  'T.b.~~~#+++++++2+++++++#~~~.b.',
  'TT..~~~#+++++++++++++++#~~~..T',
  'TTb,~~~#+++++++++++++++#~~~,bT',
  'T...~~~#+++++++++++++++#~~~...',
  'TT,b~~~#+++++++++++++++#~~~b,T',
  'TTT.~~~#+++++++++++++++#~~~.TT',
  '####www##ww####K####ww##www###',
  'TT.,~~~#;~~;;;;;;;;;~~;#~~~,.T',
  'T.b.~~~#;~~~;;;1;;;~~~;#~~~.b.',
  'TT..~~~#;~~~;;;;;;;~~~;#~~~..T',
  'TTb,~~~#;~~~;;;;;;;~~~;#~~~,bT',
  'T...~~~#;~~;;;;;;;;;~~;#~~~...',
  'TT,b~~~#;;;;;;;;;;;;;;;#~~~b,T',
  'TTT.~~~#;;;;;;;;;;;;;;;#~~~.TT',
  '####www########J########www###',
  'TT.~~~~#~~~+++++++++~~~#~~~~.T',
  'T.,~~~~#~~~+++A+++++~~~#~~~~,.',
  'TT.~~~~#~~~+++++++++~~~#~~~~.T',
  'TTb,~~~#~~~+++++++++~~~#~~~,bT',
  'TTT...b#~~~+++++++++~~~#b...TT',
  '#########ww####G####ww########',
  '#T..,...,~~..,:::,..~~..,,..T#',
  '#.......,~~...:::...~~,.....T#',
  '#..........,..:::..,.........#',
  '#,,.........,.:::.,........,.#',
  '#..P........:::::::..V.......#',
  '#,.....i...a:::::::.....j..,,#',
  '#..::::::::::::::::::::......#',
  '#,,,,.......:::::::6.....,...#',
  '#,..,.7..,..:::::::..,.....,,#',
  '#..,,..b,.....:::.....,b..,..#',
  '###############S##############',
  'b.b,.b..,b....:::....b,..b.,.b',
  'TTTTTT........:::.q......TTTTT',
  'TTTTTTT..,....:::....,..TTTTTT',
  'TTTTTT.b.,....:::....,.b.TTTTT',
  'TTTTTTT....b..:::..b....TTTTTT',
  'TTTTTT........:::........TTTTT',
  'TTTTTTTTTTTT###X###TTTTTTTTTTT',
], {
  X: ':', S: ':', Q: ':', G: ':', J: ':', K: ':', L: ':', N: ':', O: ':', A: '+', P: '.', V: '.',
  i: '.', j: '.', a: '.', q: '.', '1': ';', '2': '+', '3': ':', '4': ';', '5': '+', '6': '.', '7': '.',
});
const ESTATUA = ['Estátua de um Campeão antigo. A placa diz só: "Chegou aqui. Você também pode."'];
/** par simétrico em volta do eixo das portas (x = 15): o da esquerda em (x, y) e o espelho do outro lado */
const par = (o: string, x: number, y: number, extra: Record<string, unknown> = {}) => [{ o, x, y, ...extra }, { o, x: 31 - x - (CATALOGO_EXTERIOR[o]?.w ?? 1), y, ...extra }];
/** uma linha de tapete no eixo das portas */
const tapete = (y: number, cor: string, ponta?: 'n' | 's') => ({ o: 'passadeira', x: 14, y, cor, ...(ponta ? { ponta } : {}) });
const placas = [
  placa(g, 'q', 'PLATÔ DA LIGA DOS GUARDIÕES\nQuatro Mestres e um Campeão. Oito insígnias para entrar; coragem para ficar.'),
  placa(g, 'i', 'POSTO GUARDIÃO DO PLATÔ\nCure-se AQUI. Lá dentro, só o que couber na mochila.'),
  placa(g, 'j', 'VENDA DO PLATÔ\nPreço de altitude. Reclamações: desça a serra.'),
  placa(g, 'a', 'REGRAS DA LIGA\n1. Entrou, não volta.  2. Cinco lutas seguidas.  3. Cura só por itens.\n4. Perdeu, recomeça do primeiro Mestre.  5. É proibido chorar no tapete.'),
];
const porta = (m: string, requer: string, fala: string) => { const [x, y] = g.p(m); return { x, y, requer, fala }; };
const [sx, sy] = g.p('S');
const zona: ZonaDef = {
  id: 'A-LG', nome: 'Platô da Liga', mapa: 'A', tipo: 'cidade', tileset: 'planalto', musica: 'pico', arena: 'planalto', passo: 8,
  pouso: [5, 57],
  mapaChars: g.mapa,
  objetos: [
    obj(g, 'P', 'posto'), obj(g, 'V', 'venda'),
    // Hall da Fama (centro em x = 14, onde o Campeão chega)
    ...[9, 19].map((x) => ({ o: 'estatua', x, y: 3, texto: ESTATUA })),
    { o: 'totem', x: 14, y: 2, texto: ['O Marco do Hall da Fama. Os nomes dos Campeões da Costa do Sol estão entalhados de cima a baixo.'] },
    { o: 'passadeira', x: 13, y: 3, cor: 'ouro', ponta: 'n' }, { o: 'passadeira', x: 13, y: 4, cor: 'ouro' },
    { o: 'cristal', x: 13, y: 1, cor: 'ouro' }, { o: 'cristal', x: 15, y: 1, cor: 'ouro' }, { o: 'estandarte', x: 11, y: 1, cor: 'ouro' }, { o: 'estandarte', x: 17, y: 1, cor: 'ouro' },
    { o: 'braseiro', x: 11, y: 4, cor: 'ouro' }, { o: 'braseiro', x: 17, y: 4, cor: 'ouro' },
    // Campeão: colunata, espelhos d'água e o tapete da última luta
    { o: 'medalhao', x: 13, y: 10, cor: 'ouro' }, tapete(11, 'ouro'), tapete(12, 'ouro', 's'),
    ...par('estandarte', 13, 6, { cor: 'ouro' }), ...par('estandarte', 9, 6, { cor: 'ouro' }), ...par('coluna', 11, 7), ...par('coluna', 11, 12), ...par('braseiro', 12, 7, { cor: 'ouro' }), ...par('braseiro', 12, 12, { cor: 'ouro' }),
    ...par('estatua', 9, 7, { texto: ESTATUA }), ...par('estatua', 9, 12, { texto: ESTATUA }),
    // Domadora Pampa: curral, fardos e carro de boi
    { o: 'medalhao', x: 13, y: 19, cor: 'pampa' }, ...par('estandarte', 13, 14, { cor: 'pampa' }), ...par('ipe-amarelo', 10, 14),
    { o: 'fardo', x: 10, y: 17 }, { o: 'carro-de-boi', x: 18, y: 17 }, { o: 'cacto', x: 18, y: 18 }, { o: 'cupinzeiro', x: 11, y: 18 },
    // Pajé Neblina: totens, cristais e véus de névoa sobre poças escuras
    { o: 'medalhao', x: 13, y: 26, cor: 'nevoa' }, ...par('totem', 9, 23), ...par('totem', 9, 27), ...par('cristal', 11, 24, { cor: 'nevoa' }), ...par('cristal', 11, 27, { cor: 'nevoa' }),
    ...par('estandarte', 13, 22, { cor: 'nevoa' }), ...par('braseiro', 12, 23, { cor: 'nevoa' }), ...par('nevoa-baixa', 9, 25), ...par('nevoa-baixa', 10, 22), ...par('nevoa-baixa', 11, 28), ...par('nevoa-baixa', 4, 25), ...par('nevoa-baixa', 4, 28),
    // Ferreiro Brasa-Viva: fornalhas, poços de lava e bigornas
    { o: 'medalhao', x: 13, y: 34, cor: 'brasa' }, tapete(35, 'brasa'), tapete(36, 'brasa', 's'), ...par('fornalha', 9, 30), ...par('bigorna', 11, 33), ...par('poco-lava', 9, 35),
    ...par('estandarte', 13, 30, { cor: 'brasa' }), ...par('brasas', 8, 32), ...par('brasas', 12, 32), ...par('brasas', 12, 36), ...par('brasas', 8, 34),
    // Mestra Maré: enseada com conchas, corais e jangada
    { o: 'medalhao', x: 13, y: 42, cor: 'mar' }, tapete(43, 'mar'), tapete(44, 'mar', 's'), ...par('estandarte', 12, 38, { cor: 'mar' }), ...par('coral', 10, 42), ...par('coral', 11, 40),
    { o: 'jangada', x: 19, y: 41 }, { o: 'canoa', x: 9, y: 39 }, ...par('concha', 10, 44), ...par('coqueiro', 9, 44),
    // sala de espera: um estandarte por Mestre
    ...par('banco', 12, 48), tapete(48, 'ouro', 'n'), tapete(49, 'ouro'), tapete(50, 'ouro'),
    { o: 'estandarte', x: 12, y: 46, cor: 'mar' }, { o: 'estandarte', x: 13, y: 46, cor: 'brasa' }, { o: 'estandarte', x: 17, y: 46, cor: 'nevoa' }, { o: 'estandarte', x: 18, y: 46, cor: 'pampa' }, ...par('vitoria-regia', 8, 48, { flor: true }),
    // terreiro: portão da Liga, medalhão das Oito Insígnias e avenida de estátuas
    ...par('estandarte', 13, 52, { cor: 'ouro' }), ...par('estatua', 13, 54), { o: 'medalhao', x: 13, y: 60, cor: 'ouro' }, ...par('braseiro', 12, 61, { cor: 'ouro' }), { o: 'poste', x: 9, y: 57 }, { o: 'poste', x: 20, y: 57 },
    ...par('vitorias-pequenas', 10, 52), ...par('ipe-roxo', 2, 53), { o: 'fonte', x: 2, y: 60 }, { o: 'ipe-amarelo', x: 28, y: 58 },
    // subida
    ...par('coluna', 13, 63), ...par('estandarte', 11, 63, { cor: 'ouro' }), ...par('estatua', 13, 66), ...par('braseiro', 13, 69 - 1, { cor: 'ouro' }), ...par('ipe-roxo', 9, 65), ...par('ipe-amarelo', 8, 68),
    // quedas d'água alcançáveis de barco: pedras fecham a subida (senão a Cachoeira furaria as portas da Liga)
    ...[9, 10].flatMap((x) => [...par('pedras-queda', x, 37), ...par('pedras-queda', x, 51)]),
    // canais das encostas
    ...[8, 16, 24, 32, 40].flatMap((y, i) => par(i % 2 ? 'vitoria-regia' : 'vitorias-pequenas', i % 2 ? 4 : 5, y)),
    ...placas.map((p) => p.objeto),
  ],
  placas: placas.map((p) => p.placa),
  warps: [
    ...saidas(g, 'X', 'A10', 21, 1, 's'),
    entrada(g, 'P', 'posto', 'A-LG-posto', 6, 8),
    entrada(g, 'V', 'venda', 'A-LG-venda', 5, 7),
  ],
  portoes: [
    { x: sx, y: sy, requer: 'insignias:8', sprite: 'npc-homem-4', fala: 'Alto! Sou o Guardião da Entrada. Daqui para cima é o Platô da Liga.\fMostre o estojo… Faltam insígnias aí. São OITO, criatura: uma de cada ginásio da Costa do Sol. Volte quando o estojo estiver cheio.' },
    porta('G', '!flag:liga-em-curso', 'A porta da sala de espera trancou atrás de você. Na Liga só se anda para a frente.'),
    porta('K', 'flag:liga-1', 'A porta só abre para quem vencer a Mestra Maré.'),
    porta('L', 'flag:liga-2', 'A porta só abre para quem vencer o Ferreiro Brasa-Viva.'),
    porta('N', 'flag:liga-3', 'A porta só abre para quem vencer o Pajé Neblina.'),
    porta('Q', 'flag:liga-campeao', 'A porta do Hall da Fama só se abre pelas mãos do Campeão.'),
    porta('O', 'flag:liga-4', 'A porta só abre para quem vencer a Domadora Pampa. Do outro lado espera o Campeão.'),
  ],
  npcs: [
    // Torre de Desafios (spec 10A item 35): 1 batalha por dia no nível 50, depois da Liga (src/data/eventos/regras.ts, src/data/torre.ts)
    { id: 'a-lg-torre', sprite: 'npc-homem-4', x: 4, y: 53, dir: 's', se: 'flag:liga-vencida', script: 'torre-desafios' },
    // Gincana e Safári (spec 10A itens 32 e 33): o carreiro leva ao Vale do Buriti-Alto (A-GN) depois da Liga (src/data/eventos/posliga.ts)
    { id: 'carreiro-gincana', sprite: 'npc-idoso', x: 28, y: 55, dir: 'o', se: 'flag:liga-vencida', script: 'carreiro-ida' },
    gente(g, 'A', 'liga-recepcao', 'npc-atendente-posto', 'Guardiã da Sala de Espera', { script: 'liga-recepcao' }),
    gente(g, '1', 'liga-mare', 'liga-mare', 'Mestra Maré', { script: 'liga-1' }),
    gente(g, '2', 'liga-brasa-viva', 'liga-brasa-viva', 'Ferreiro Brasa-Viva', { script: 'liga-2' }),
    gente(g, '3', 'liga-neblina', 'liga-neblina', 'Pajé Neblina', { script: 'liga-3' }),
    gente(g, '4', 'liga-pampa', 'liga-pampa', 'Domadora Pampa', { script: 'liga-4' }),
    gente(g, '5', 'liga-arace', 'liga-arace', 'Cacique Aracê', { script: 'liga-5' }),
    gente(g, '6', 'liga-veterana', 'cl-montanhista', 'Veterana Cumeeira', { mov: 'olhar', fala: ['Maré mistura Rio com Veneno; Brasa-Viva, Brasa com Ferro; Neblina, Mente com Assombro; Pampa, Comum com Ginga.', 'O Cacique Aracê usa de tudo um pouco, e guarda para o fim uma criatura do tipo Lenda. Encanto e Geada assustam Lenda.'] }),
    gente(g, '7', 'liga-menino', 'cl-crianca-m', 'Torcedor Pequi', { mov: 'vagar', fala: ['Eu venho todo dia ver quem entra. Sair pela porta da frente, vi poucos.', 'Você tem cara de quem sai. Ou de quem volta rápido. Uma das duas.'] }),
    // Desafiantes do terreiro (src/data/treinadores/liga.ts): fora do caminho e das portas; só desafiam quem fala com eles ou passa a dois passos da frente deles (o verificador exige 2 tiles de visão)
    { id: 'A-LG-1', sprite: 'cl-pescador', x: 9, y: 54, dir: 's', treinador: 'A-LG-1', visao: 2 },
    { id: 'A-LG-2', sprite: 'cl-ferreiro', x: 18, y: 54, dir: 's', treinador: 'A-LG-2', visao: 2 },
    { id: 'A-LG-3', sprite: 'cl-repentista', x: 27, y: 57, dir: 'o', treinador: 'A-LG-3', visao: 2 },
    { id: 'A-LG-4', sprite: 'cl-vaqueiro', x: 11, y: 60, dir: 'o', treinador: 'A-LG-4', visao: 2 },
    { id: 'A-LG-5', sprite: 'cl-mateira', x: 23, y: 60, dir: 'n', treinador: 'A-LG-5', visao: 2 },
    { id: 'A-LG-6', sprite: 'cl-capoeirista', x: 26, y: 59, dir: 'o', treinador: 'A-LG-6', visao: 2 },
    { id: 'taina', sprite: 'taina', x: 15, y: 58, dir: 'n', se: 'flag:liga-vencida&!flag:rival-5', script: 'rival-5' },
  ],
  // oferenda dos Guardiões a quem chega: sem ela a mochila honesta não fecha as cinco lutas (docs/QA-TRECHO-2.md)
  itens: [
    { x: 1, y: 61, item: 'elixir-andiroba', qtd: 3, flag: 'item:A-LG:terreiro-oeste' },
    { x: 28, y: 61, item: 'cha-guarana', flag: 'item:A-LG:terreiro-leste' },
  ],
  gatilhos: [{ x: 15, y: 52, script: 'liga-entrada', se: '!flag:liga-em-curso' }],
};
export default zona;
