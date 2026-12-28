import type { ZonaDef } from '../../core/tipos';
import { grade, saidas, gente, duelista, item, E } from './_b1-lib';

/**
 * B-CV — Caverna Vulcânica (opcional; boca no terceiro degrau da Chapada dos Paredões). Escura: exige o Lampião.
 * Galerias de rocha morna e pontes entre lagos e rios de lava; no salão do fundo dorme o Boitatá (173), que só
 * desperta para quem traz a Insígnia do Cristal (10) — evento `b1-boitata`, nível 50, lendário.
 * Escondidos: o nicho do veio rachado (Quebra-pedra) e a câmara do pedregulho (Força). Selvagens 48–51; treinadores 48–51.
 */
// lagos, rios de lava (`x`, sempre cobertos pelo objeto `lava`, que bloqueia) e galerias; `=` são pontes sobre a lava
const g = grade('B-CV', [
  '########################################',
  '###########xxxxxx.......#xxx############',
  '#########xxxxxxxx.......xxxxx###########',
  '########xxxxTxxxx...B...xxTxx###########',
  '########xxxxxxxxx.......xxxxx#.....#####',
  '########xxxxxxxxx#x.:.xx##xxx#z....#####',
  '#########xxxxxxxx##...::===:::.....#####',
  '###########xxxxxx###:#xxxxxxxx.....#####',
  '###xxxx#############:xxxxxxxxx##%%######',
  '##xxxxxxx%%%%%%%%%%#=xxxxxxxxx##%%######',
  '#xxxxxxxx%%%%%3%%%%#=xxxxxxxxx##%%######',
  '#xxxTxxxx%%%%%%%%%%#=xxxxTxxxxx#%%######',
  '#xxxxxxxx%%%%%%%%%%#=xxxxxxxxxx#%%#....#',
  '#xxxxx######%#######:xxxx#xxxx##%%#..j.#',
  '#xxxxx%%%%%%%%%%%%%%:%#####xxx##%%p....#',
  '#xxTxx%%%%%%%%%%%%%%%%#####xxx#4%%#....#',
  '##xxxx%%1##################xx###%%#....#',
  '###xx#%%#xxxxxxxxxx#xxxxx#xxxxxx%%######',
  '###%%%%%xxxxxxxxxxxxxxxxxxxxTxxx%%xxxxx#',
  '###%%%%%xxxxxxxxxxxxxx##xxxxxxxx==xxxxx#',
  '###q%%%%xxxxTxxxxxxx##%%%%xxxxxx==xxTxx#',
  '###%%%%%xxxxxxxxxxxx##%%%%xxxxxx%%xxxxx#',
  '###%%%%%xxxxxxxxxTxx##%%%%%%%%%%%%%xx###',
  '###%%%%%xxxxxxxxxxxx##%%%%%%%%%%%%%#####',
  '######%%xxxxxxxxxxxx########%###########',
  '#xxxxx==##xxxxxxxx##########%###########',
  '#xxTxx==##################%%%%%%%%%%xxx#',
  '#xxxxx%%%%%%%%%%%%%%%%%%##%%%%%%%%%%xxx#',
  '##xxxx%%%%%%%%%%%%%%%%%%##%%%%2%%%%%xxx#',
  '##########xxxxxx#%%%%%%%##%%%%%%%%i%xxx#',
  '##......#xxxxxxx#%%%%%%%#x%%%%%%%%%%xTx#',
  '##..k...r%%====%%%%%%%%%xx%%%%%%%%%%xxx#',
  '##......#xxxxxxx#%%%%%%%xxxxxxxxxxxxxxx#',
  '##......#xxxTxxx#%.....%xxxxxTxxxxxxxxx#',
  '##########xxxxx##%.....%##xxxxxxx#xx#x##',
  '####################D###################',
], { D: '+', B: '.', '1': '%', '2': '%', '3': '%', '4': '%', k: '.', j: '.', z: '.', q: '%', i: '%' });
/** todo tile de lava recebe a cobertura que bloqueia a passagem (com crostas e bolhas) */
const semLava = (x: number, y: number) => (g.mapa[y]?.[x] ?? '#') !== 'x';
const LAVA = g.mapa.flatMap((l, y) => [...l].flatMap((c, x) => {
  if (c !== 'x') return [];
  const n = semLava(x, y - 1), s = semLava(x, y + 1), o = semLava(x - 1, y), e = semLava(x + 1, y);
  const margem = (n ? 'n' : '') + (s ? 's' : '') + (o ? 'o' : '') + (e ? 'l' : '') + (!n && !o && semLava(x - 1, y - 1) ? '1' : '') + (!n && !e && semLava(x + 1, y - 1) ? '2' : '') + (!s && !o && semLava(x - 1, y + 1) ? '3' : '') + (!s && !e && semLava(x + 1, y + 1) ? '4' : '');
  return [{ o: 'lava', x, y, ...(margem ? { margem } : {}) }];
}));
const em = (o: string, pts: [number, number][], extra: Record<string, unknown> = {}) => pts.map(([x, y]) => ({ o, x, y, ...extra }));
const zona: ZonaDef = {
  id: 'B-CV', nome: 'Caverna Vulcânica', mapa: 'B', tipo: 'caverna', tileset: 'caverna', musica: 'caverna', arena: 'vulcao', escuro: true, passo: 11,
  mapaChars: g.mapa,
  objetos: [
    { o: 'placa', x: 23, y: 33 }, { o: 'pedra-grande', x: 28, y: 31 }, ...LAVA,
    // salão do Boitatá: braseiros e basalto em volta do lugar onde ele dorme
    { o: 'medalhao', x: 18, y: 5, cor: 'brasa' }, ...em('braseiro', [[17, 3], [23, 3]], { cor: 'brasa' }), ...em('coluna', [[17, 1], [23, 1]]), ...em('coluna', [[17, 4], [23, 4]], { quebrada: true }),
    ...em('basalto', [[10, 11], [2, 19], [22, 20], [24, 23], [34, 26], [17, 29], [22, 29], [2, 33], [37, 12]]),
    ...em('fumarola', [[9, 12], [18, 9], [3, 23], [5, 18], [26, 28], [23, 28], [7, 33], [35, 16], [34, 4]]),
    ...em('cristal', [[17, 12], [35, 12], [7, 30]], { cor: 'brasa' }), ...em('cristal', [[2, 30], [34, 7]], { cor: 'pampa' }),
    ...em('brasas', [[7, 15], [11, 14], [15, 15], [18, 14], [6, 18], [7, 21], [6, 23], [4, 22], [8, 27], [12, 28], [15, 27], [19, 28], [21, 30], [18, 32], [22, 32], [12, 10], [16, 11], [19, 5], [21, 5], [32, 10], [33, 13], [32, 16], [33, 22], [30, 22], [27, 23], [23, 22], [28, 26], [31, 27], [33, 30], [29, 29], [32, 4], [33, 6], [36, 14], [5, 32]]),
  ],
  placas: [{ x: 23, y: 33, texto: 'CAVERNA VULCÂNICA\nO chão esquenta a cada passo para o norte. Lá no fundo, o calor tem respiração.' }],
  warps: saidas(g, 'D', 'B-CH', 35, 32, 's', 'caverna'),
  npcs: [
    duelista(g, '1', 'B-CV-1', 'cl-garimpeiro', 'o', 4),
    duelista(g, '2', 'B-CV-2', 'cl-mergulhador', 'n', 3),
    duelista(g, '3', 'B-CV-3', 'cl-montanhista', 'l', 4),
    duelista(g, '4', 'B-CV-4', 'cl-ferreiro', 'l', 3),
    gente(g, 'B', 'boitata', 'c:boitata', 'Boitatá', { dir: 's', se: '!flag:boitata-ok', script: 'b1-boitata' }),
  ],
  gatilhos: [{ x: 19, y: 5, w: 3, h: 1, script: 'b1-boitata', se: '!flag:boitata-ok' }],
  itens: [item(g, 'k', 'pt-50'), item(g, 'j', 'elixir-andiroba', 2), item(g, 'z', 'pedra-solar'), item(g, 'q', 'fumaca-andiroba-forte', 2, true), item(g, 'i', 'garrafada', 2, true)],
  habitats: [{
    // 6.4 (B-CV, C): Morcegão (c), Vampirinha (r, noite), Calangão (c), Escorpim (c) e Escorpião-Rei (r) — o Escorpim já
    // aparece crescido no nível 48+. Completam a gruta Caranguejeirão e Noitão, das grutas da Costa, que fogem do frio.
    metodo: 'caverna', taxa: 0.1,
    todos: [E(31, 56, 58, 24), E(42, 56, 58, 22), E(146, 56, 58, 22), E(148, 56, 58, 14), E(172, 57, 59, 12), E(166, 56, 58, 6)],
    noite: [E(31, 56, 58, 22), E(42, 56, 58, 18), E(146, 56, 58, 18), E(32, 57, 59, 10), E(148, 56, 58, 14), E(172, 57, 59, 12), E(166, 56, 58, 6)],
    camadas: [{
      apos: 13,
      todos: [E(31, 54, 56, 22), E(42, 54, 56, 22), E(146, 54, 56, 24), E(148, 54, 56, 14), E(172, 55, 57, 12), E(166, 54, 56, 6)],
      noite: [E(31, 54, 56, 20), E(42, 54, 56, 18), E(146, 54, 56, 18), E(32, 55, 57, 14), E(148, 54, 56, 12), E(172, 55, 57, 12), E(166, 54, 56, 6)],
    }],
  }],
};
export default zona;
