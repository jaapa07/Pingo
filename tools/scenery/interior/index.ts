/** Gancho do bake para interiores (docs/BAKE.md): tilesets com pintor próprio e pintores de objetos. */
import { casa, type TilesetInterior } from '../../../src/data/tilesets/casa';
import { predio } from '../../../src/data/tilesets/predio';
import { ginasio } from '../../../src/data/tilesets/ginasio';
import { industrial } from '../../../src/data/tilesets/industrial';
import { tilesetProprio } from './zona';
import { TEMAS_SERVICOS } from './estilos';

export const DADOS_INTERIOR: TilesetInterior[] = [casa, predio, ginasio, industrial];
/** o bake conhece também os temas regionais de Posto e Venda (fora do tilesheet: essas salas não têm peças removíveis) */
export const TILESETS_INTERIOR = DADOS_INTERIOR.map((ts) => tilesetProprio(ts === predio ? { ...predio, temas: [...predio.temas, ...TEMAS_SERVICOS] } : ts));
export { PINTORES_INTERIOR } from './objetos';
