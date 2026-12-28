/**
 * Postos e Vendas de todas as cidades: UM lugar só para planta de sala, estilo regional e mobília.
 * As funções `postoGuardiao`/`venda` das bibliotecas de zona chamam `salaPosto`/`salaVenda` e só acrescentam gente,
 * falas, estoques e textos. Não é zona.
 *
 * O que NÃO varia (outras zonas, saves e testes contam com isso):
 * - Posto: chegada em (6, 8), capacho em (6, 9) e (7, 9), atendente em (7, 2) atrás do balcão, freguês em (7, 4);
 * - Venda: chegada em (5, 7), capacho em (5, 8) e (6, 8), vendedor em (8, 2) atrás do balcão, freguês em (8, 4);
 * - tile que era livre na planta antiga (Posto 14×10, Venda 12×9) continua livre ou encosta num livre: um jogo salvo
 *   em qualquer ponto da sala antiga não fica preso (conferido por tools/verifica-servicos.mts).
 *
 * Legenda das plantas (cada letra é a ÂNCORA, canto inferior esquerdo do objeto; as demais posições ficam `.`):
 *   parede: K mural · W janela · n enfeite de parede
 *   chão: h máquina de cura (2) · B balcão (3) · V viveiro · Q rádio (só onde há) · s assento (2) · a tapete da entrada
 *         o tapete da saleta · E peça grande (2, com altura) · F peça alta (1) · G peça baixa (1) · P prateleira (2)
 *         C banca baixa (2) · T pilar · D capacho · 1–4 gente
 */
import type { NpcDef, ObjetoSpawn, Warp } from '../../core/tipos';

type Ponto = [number, number];
type Planta = string[];

/* ------------------------------ plantas ------------------------------ */
const POSTOS: Record<string, Planta> = {
  /** salão clássico: máquina à esquerda, viveiro no canto */
  salao: [
    '##############',
    '##nK##n#nWn#n#',
    '#F..h..1...V.#',
    '#.....B......#',
    '#Q...........#',
    '#.s........2.#',
    '#..3.........#',
    '#.....a...4.F#',
    '#G..........G#',
    '######DD######',
  ],
  /** com saleta de estar à direita, atrás de uma meia-parede */
  saleta: [
    '#################',
    '##nK##n#nW#n###W#',
    '#F..h..1..V.#E..#',
    '#.....B.....#...#',
    '#...............#',
    '#............s..#',
    '#..3.........4.F#',
    '#.....a......o..#',
    '#Q.G.......2...G#',
    '######DD#########',
  ],
  /** cantos cortados: viveiro à esquerda, máquina à direita */
  chanfrado: [
    '##############',
    '##nKn#nWn##n##',
    '#V...F.1.h..F#',
    '#....B.......#',
    '#............#',
    '#E.........2.#',
    '##..3.......##',
    '##....a...4.##',
    '##.s......Q.##',
    '######DD######',
  ],
  /** viveiro num quartinho próprio e balcão corrido */
  alcova: [
    '################',
    '###K##n#nWn###n#',
    '#E..h..1....#V.#',
    '#.....B.....#..#',
    '#..............#',
    '#............2.#',
    '#F.3...........#',
    '#.....a....#...#',
    '#Gs.....4..#G.F#',
    '######DD########',
  ],
  /** nave com quatro pilares */
  pilares: [
    '################',
    '##nK##n#nWn#n###',
    '#F..h..1...V.E.#',
    '#.....B........#',
    '#..............#',
    '#.T.......T...F#',
    '#..3.......2...#',
    '#.....a......o.#',
    '#QT.......T.4..#',
    '######DD########',
  ],
};
const VENDAS: Record<string, Planta> = {
  /** armazém clássico: duas prateleiras no fundo */
  armazem: [
    '############',
    '###K##nW#n##',
    '#P..P...1.F#',
    '#......B...#',
    '#..........#',
    '#.GG.....2.#',
    '#..........#',
    '#F...a..P..#',
    '#####DD#####',
  ],
  /** com depósito à direita, atrás de uma meia-parede */
  deposito: [
    '################',
    '###K#nnW#nn###W#',
    '#P..F...1.G#P..#',
    '#......B...#...#',
    '#..............#',
    '#C........2....#',
    '#...........C..#',
    '#G...a........G#',
    '#####DD#########',
  ],
  /** balcão encostado na parede e bancas no meio do salão */
  bancas: [
    '############',
    '##nK##nW#n##',
    '#F..P...1.F#',
    '#.......B..#',
    '#..........#',
    '#C..C....2.#',
    '#..........#',
    '#P...a....G#',
    '#####DD#####',
  ],
  /** empório largo: prateleiras dos dois lados e peça grande no canto */
  emporio: [
    '##############',
    '###K#nnW#nn###',
    '#P..F...1..E.#',
    '#......B.....#',
    '#............#',
    '#P........2..#',
    '#...........G#',
    '#G...a....P..#',
    '#####DD#######',
  ],
};

/* ------------------------------ estilos ------------------------------ */
/** listas usadas em ordem, uma por marca da planta (a lista recomeça quando acaba) */
interface Mobilia { assento: string; tapete: string; saleta: string; janela: string; parede: string[]; grande: string[]; alta: string[]; baixa: string[]; prateleira: string[]; banca: string[] }
type Estilo = 'litoral' | 'mata' | 'serra' | 'ferrugem' | 'neve' | 'cerrado' | 'pantanal' | 'chapada' | 'brejo' | 'planalto';
const ESTILOS: Record<Estilo, { posto: Partial<Mobilia>; venda: Partial<Mobilia> }> = {
  litoral: {
    posto: { saleta: 'tapete-palha', janela: 'escotilha', parede: ['rede-pesca', 'boia', 'remos', 'lampiao-parede', 'rede-pesca'], grande: ['aquario'], alta: ['planta-b', 'canoa-prateleira', 'planta-b'], baixa: ['covo', 'cabeco-amarra'] },
    venda: { tapete: 'tapete-chita', janela: 'escotilha', parede: ['remos', 'boia', 'rede-pesca', 'lampiao-parede'], grande: ['aquario'], alta: ['canoa-prateleira', 'tonel'], baixa: ['covo', 'isopor', 'cesto'] },
  },
  mata: {
    posto: { assento: 'banco-tora', saleta: 'tapete-palha', janela: 'vitral', parede: ['cipo-parede', 'ervas', 'cipo-parede', 'lampiao-parede'], grande: ['estante'], alta: ['bananeira', 'planta-b', 'planta'], baixa: ['bromelia', 'cesto', 'bromelia'] },
    venda: { tapete: 'tapete-chita', parede: ['ervas', 'cipo-parede', 'trancas', 'cipo-parede'], grande: ['prateleira-cestos'], alta: ['bananeira', 'planta-b'], baixa: ['bromelia', 'cesto', 'saco-graos'] },
  },
  serra: {
    posto: { saleta: 'tapete-la', janela: 'vitral', parede: ['relogio', 'quadro', 'lampiao-parede', 'casaco'], grande: ['lareira', 'estante'], alta: ['cristaleira', 'planta-b', 'aquecedor'], baixa: ['planta-c', 'mesa-centro', 'lenha'] },
    venda: { tapete: 'tapete-b', parede: ['relogio', 'casaco', 'trancas', 'lampiao-parede'], grande: ['lareira'], alta: ['queijos', 'aquecedor', 'queijos'], baixa: ['saco-graos', 'lenha', 'pote-barro'] },
  },
  ferrugem: {
    posto: { parede: ['cano', 'engrenagem-parede', 'cano', 'lampiao-parede', 'ferramentas'], saleta: 'tapete-a', grande: ['bancada'], alta: ['aquecedor', 'armario', 'planta'], baixa: ['tambor', 'caixote'] },
    venda: { tapete: 'tapete-b', parede: ['ferramentas', 'engrenagem-parede', 'cano', 'ferramentas'], grande: ['bancada'], alta: ['armario', 'aquecedor'], baixa: ['tambor', 'vagonete', 'caixote'] },
  },
  neve: {
    posto: { saleta: 'tapete-la', janela: 'janela-neve', parede: ['casaco', 'lampiao-parede', 'quadro', 'trancas'], grande: ['lareira'], alta: ['aquecedor', 'armario', 'planta-b'], baixa: ['lenha', 'cesto', 'lenha'] },
    venda: { tapete: 'tapete-la', janela: 'janela-neve', parede: ['casaco', 'trancas', 'lampiao-parede', 'casaco'], grande: ['lareira'], alta: ['aquecedor', 'queijos', 'tonel'], baixa: ['lenha', 'saco-graos', 'barril'] },
  },
  cerrado: {
    posto: { saleta: 'tapete-palha', parede: ['bandeirinhas', 'viola-parede', 'bandeirinhas', 'lampiao-parede', 'bandeirinhas'], grande: ['fogao-lenha'], alta: ['filtro-barro', 'cacto-vaso', 'atabaques'], baixa: ['pote-barro', 'cesto'] },
    venda: { tapete: 'tapete-chita', parede: ['bandeirinhas', 'trancas', 'bandeirinhas', 'viola-parede'], grande: ['fogao-lenha'], alta: ['tonel', 'filtro-barro', 'cacto-vaso'], baixa: ['saco-graos', 'pote-barro', 'cesto'] },
  },
  pantanal: {
    posto: { saleta: 'tapete-couro', parede: ['berrante', 'chapeu-couro', 'remos', 'lampiao-parede', 'chapeu-couro'], grande: ['rede'], alta: ['filtro-barro', 'planta-b', 'tonel'], baixa: ['sela', 'feno', 'covo'] },
    venda: { tapete: 'tapete-couro', parede: ['chapeu-couro', 'berrante', 'trancas', 'remos'], grande: ['rede'], alta: ['tonel', 'canoa-prateleira'], baixa: ['sela', 'feno', 'saco-graos'] },
  },
  chapada: {
    posto: { saleta: 'tapete-couro', parede: ['picaretas', 'lampiao-parede', 'quadro-ex-voto', 'lampiao-parede', 'picaretas'], grande: ['forno-barro'], alta: ['cacto-vaso', 'cristais', 'filtro-barro'], baixa: ['geodo', 'pote-barro'] },
    venda: { tapete: 'tapete-a', parede: ['picaretas', 'trancas', 'lampiao-parede', 'ferramentas'], grande: ['forno-barro'], alta: ['cristais', 'cacto-vaso', 'tonel'], baixa: ['geodo', 'vagonete', 'pote-barro'] },
  },
  brejo: {
    posto: { assento: 'banco-tora', saleta: 'tapete-la', parede: ['lampiao-parede', 'ervas', 'cipo-parede', 'lampiao-parede'], grande: ['aquario'], alta: ['frascos', 'planta-b', 'frascos'], baixa: ['cogumelos', 'pote-barro', 'cogumelos'] },
    venda: { tapete: 'tapete-a', parede: ['ervas', 'lampiao-parede', 'ervas', 'cipo-parede'], grande: ['estante-lab'], alta: ['caldeirao', 'frascos', 'caldeirao'], baixa: ['cogumelos', 'pote-barro', 'cogumelos'] },
  },
  planalto: {
    posto: { saleta: 'tapete-la', janela: 'vitral', parede: ['mapa-estelar', 'relogio', 'lampiao-parede', 'mapa-estelar'], grande: ['estante'], alta: ['telescopio', 'globo', 'planta'], baixa: ['planta-c', 'mesa-centro'] },
    venda: { tapete: 'tapete-c', parede: ['mapa-estelar', 'lampiao-parede', 'mapa-estelar', 'relogio'], grande: ['estante'], alta: ['globo', 'telescopio', 'cristaleira'], baixa: ['bau', 'geodo', 'planta-c'] },
  },
};
const PADRAO: Mobilia = { assento: 'banco-almofada', tapete: 'tapete-b', saleta: 'tapete-a', janela: 'janela', parede: ['quadro'], grande: ['estante'], alta: ['planta'], baixa: ['caixote'], prateleira: ['prateleira', 'prateleira-cestos'], banca: ['banca'] };

/** estilo, plantas e o toque próprio de cada cidade (peças que passam na frente da lista do estilo) */
interface Cidade { estilo: Estilo; posto: keyof typeof POSTOS; venda: keyof typeof VENDAS; toquePosto?: Partial<Mobilia>; toqueVenda?: Partial<Mobilia> }
const CIDADES: Record<string, Cidade> = {
  A2: { estilo: 'litoral', posto: 'salao', venda: 'armazem' },
  A3: { estilo: 'mata', posto: 'chanfrado', venda: 'bancas' },
  A4: { estilo: 'litoral', posto: 'saleta', venda: 'deposito', toquePosto: { parede: ['mapa-linhas', 'boia'], baixa: ['ancora', 'cabeco-amarra'] }, toqueVenda: { parede: ['mapa-linhas'], baixa: ['ancora', 'isopor'] } },
  A5: { estilo: 'litoral', posto: 'pilares', venda: 'emporio', toquePosto: { saleta: 'tapete-palha', alta: ['maquina-costura'] }, toqueVenda: { alta: ['frascos'] } },
  A6: { estilo: 'litoral', posto: 'alcova', venda: 'bancas', toquePosto: { parede: ['lampiao-parede', 'remos'], baixa: ['ancora'] }, toqueVenda: { parede: ['lampiao-parede', 'lampiao-parede'] } },
  A7: { estilo: 'serra', posto: 'saleta', venda: 'emporio' },
  A8: { estilo: 'ferrugem', posto: 'alcova', venda: 'armazem' },
  A9: { estilo: 'neve', posto: 'chanfrado', venda: 'deposito', toquePosto: { parede: ['ervas', 'trancas'], alta: ['atabaques'] }, toqueVenda: { parede: ['ervas'] } },
  A10: { estilo: 'mata', posto: 'saleta', venda: 'emporio', toquePosto: { grande: ['prateleira-cestos'] } },
  'A-LG': { estilo: 'planalto', posto: 'pilares', venda: 'armazem', toquePosto: { grande: ['trofeus'], alta: ['planta'] }, toqueVenda: { alta: ['gin-estatua'] } },
  B1: { estilo: 'cerrado', posto: 'salao', venda: 'deposito', toqueVenda: { baixa: ['feno'] } },
  B2: { estilo: 'pantanal', posto: 'alcova', venda: 'armazem' },
  B3: { estilo: 'chapada', posto: 'chanfrado', venda: 'bancas' },
  B4: { estilo: 'chapada', posto: 'pilares', venda: 'emporio', toquePosto: { parede: ['bandeirinhas', 'lampiao-parede'], alta: ['aquecedor'], baixa: ['lenha'] }, toqueVenda: { parede: ['bandeirinhas', 'bandeirinhas'], alta: ['aquecedor'], baixa: ['lenha'] } },
  B5: { estilo: 'cerrado', posto: 'saleta', venda: 'emporio', toquePosto: { alta: ['atabaques'], grande: ['estante'] }, toqueVenda: { alta: ['atabaques'] } },
  B6: { estilo: 'brejo', posto: 'pilares', venda: 'deposito' },
  B7: { estilo: 'neve', posto: 'saleta', venda: 'bancas', toqueVenda: { baixa: ['saco-graos'] } },
  B8: { estilo: 'planalto', posto: 'salao', venda: 'emporio' },
  B9: { estilo: 'pantanal', posto: 'saleta', venda: 'deposito', toquePosto: { parede: ['rede-pesca', 'berrante'], baixa: ['ancora', 'covo'] }, toqueVenda: { parede: ['rede-pesca'], baixa: ['isopor'] } },
  PP: { estilo: 'neve', posto: 'alcova', venda: 'emporio', toquePosto: { parede: ['mapa-linhas', 'casaco'] } },
};
/** cidade sem estilo próprio (zona nova): litoral, planta clássica */
const NOVA: Cidade = { estilo: 'litoral', posto: 'salao', venda: 'armazem' };

/* ------------------------------ montagem ------------------------------ */
export interface SalaServico {
  mapa: string[]; objetos: ObjetoSpawn[];
  /** tiles do capacho de saída */
  saidas: Ponto[];
  /** lugar da gente: '1' atendente/vendedor; '2', '3' e '4' visitantes */
  gente: (marca: string) => Ponto;
}
/** separa as marcas da planta; nada aqui lança exceção (as zonas carregam todas juntas) */
function ler(planta: Planta): { mapa: string[]; marcas: Map<string, Ponto[]> } {
  const marcas = new Map<string, Ponto[]>();
  const mapa = planta.map((l, y) => [...l].map((c, x) => {
    if (c === '#' || c === '.' || c === 'T') return c;
    marcas.set(c, [...(marcas.get(c) ?? []), [x, y]]);
    return 'KWn'.includes(c) ? '#' : c === 'D' ? '+' : '.';
  }).join(''));
  return { mapa, marcas };
}
function montar(planta: Planta, m: Mobilia, fixos: Record<string, (x: number, y: number) => ObjetoSpawn>): SalaServico {
  const { mapa, marcas } = ler(planta), objetos: ObjetoSpawn[] = [];
  const listas: Record<string, string[]> = { n: m.parede, W: [m.janela], E: m.grande, F: m.alta, G: m.baixa, s: [m.assento], a: [m.tapete], o: [m.saleta], P: m.prateleira, C: m.banca };
  for (const [marca, pontos] of marcas) pontos.forEach(([x, y], i) => {
    if (fixos[marca]) { objetos.push(fixos[marca](x, y)); return; }
    const lista = listas[marca]; if (!lista?.length) return;
    objetos.push({ o: lista[i % lista.length], x, y });
  });
  return { mapa, objetos, saidas: marcas.get('D') ?? [], gente: (marca) => marcas.get(marca)?.[0] ?? [6, 6] };
}
/** o toque da cidade entra na frente; as peças do estilo completam a lista */
const juntar = (...partes: (Partial<Mobilia> | undefined)[]): Mobilia => partes.reduce<Mobilia>((r, p) => {
  const s = { ...r } as Record<string, unknown>;
  for (const [k, v] of Object.entries(p ?? {})) s[k] = v;
  return s as unknown as Mobilia;
}, PADRAO);
const comToque = (base: Partial<Mobilia>, toque?: Partial<Mobilia>): Partial<Mobilia> => {
  const r = { ...base, ...toque } as Record<string, unknown>;
  for (const k of ['parede', 'grande', 'alta', 'baixa'] as const) if (toque?.[k]) r[k] = [...toque[k], ...(base[k] ?? []).filter((o) => !toque[k]!.includes(o))];
  return r as Partial<Mobilia>;
};

const CURA = ['A máquina de cura do Posto: seis berços de cuia e uma luz verde que dá sono só de olhar.'];
/** Sala do Posto Guardião da cidade. `mural` = objeto (e textos) do quadro da parede; `radio` = tem rádio com script. */
export function salaPosto(cidade: string, o: { mural: { o: string; texto?: string[] }; radio?: boolean }): SalaServico {
  const c = CIDADES[cidade] ?? NOVA, m = juntar(comToque(ESTILOS[c.estilo].posto, c.toquePosto), { tapete: 'tapete-folha' });
  const s = montar(POSTOS[c.posto], m, {
    K: (x, y) => ({ ...o.mural, x, y }),
    h: (x, y) => ({ o: 'maquina-cura', x, y, texto: CURA }),
    B: (x, y) => ({ o: 'balcao-posto', x, y }),
    V: (x, y) => ({ o: 'viveiro', x, y, script: 'viveiro' }),
    Q: (x, y) => (o.radio ? { o: 'radio', x, y, script: 'radio' } : { o: 'planta', x, y }),
  });
  s.objetos.unshift({ o: 'tema', x: 0, y: 0, tema: `posto-${c.estilo}` });
  return s;
}
/** Sala da Venda da cidade; `prateleira` = texto ao examinar as prateleiras. */
export function salaVenda(cidade: string, o: { prateleira: string[] }): SalaServico {
  const c = CIDADES[cidade] ?? NOVA, m = juntar(comToque(ESTILOS[c.estilo].venda, c.toqueVenda));
  const s = montar(VENDAS[c.venda], m, { K: (x, y) => ({ o: 'quadro', x, y }), B: (x, y) => ({ o: 'balcao-venda', x, y }) });
  for (const p of s.objetos) if (m.prateleira.includes(p.o)) p.texto = o.prateleira;
  s.objetos.unshift({ o: 'tema', x: 0, y: 0, tema: `venda-${c.estilo}` });
  return s;
}
/** capacho de saída: um warp de porta por tile, de volta para a calçada da cidade */
export const portasServico = (s: SalaServico, cidade: string, volta: Ponto): Warp[] => s.saidas.map(([x, y]) => ({ x, y, para: { zona: cidade, x: volta[0], y: volta[1], dir: 's' }, tipo: 'porta' }));
/** gente num lugar marcado da sala */
export const pessoaEm = ([x, y]: Ponto, id: string, sprite: string, nome: string, resto: Partial<NpcDef> = {}): NpcDef => ({ id, sprite, x, y, nome, ...resto }) as NpcDef;
