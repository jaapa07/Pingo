/**
 * Clima do dia: o tempo que se VÊ nas zonas sem `clima` fixo (chuva passageira, sol aberto, neblina da manhã, poeira).
 * Sai da região, do dia e da hora do relógio do jogo, sem tocar no rng do save. É só paisagem: em batalha continua
 * valendo apenas `ZonaDef.clima` (docs/ZONAS.md, "Clima do dia"), então nenhum encontro nem dano muda por causa dele.
 */
import type { ClimaId, Periodo, ZonaDef } from '../core/tipos';

/** chance de cada tempo, em %, por tileset; o que falta para 100 é tempo limpo, com sombra de nuvem passando no chão */
const CHANCES: Record<string, Partial<Record<ClimaId, number>>> = {
  costa: { sol: 26, chuva: 13, garoa: 9 },
  mata: { sol: 16, chuva: 18, garoa: 12, nevoa: 8 },
  serra: { sol: 14, chuva: 9, garoa: 13, nevoa: 20 },
  cerrado: { sol: 32, chuva: 8, poeira: 13 },
  chapada: { sol: 40, poeira: 15 },
  ferrugem: { sol: 8, chuva: 12, garoa: 14, nevoa: 16 },
  pantanal: { sol: 18, chuva: 22, nevoa: 10 },
  brejo: { chuva: 20, garoa: 16, nevoa: 20 },
  planalto: { sol: 30, nevoa: 12 },
  pico: { sol: 20, garoa: 28, nevoa: 8 },
  geada: { sol: 18, garoa: 30 },
};
/** vizinhas dividem o mesmo céu: quem sai da vila na chuva continua na chuva pela estrada */
const REGIOES: Record<string, string[]> = {
  'costa-sul': ['A1', 'A-R1', 'A2', 'A-R2'], mata: ['A3', 'A-MS', 'A-MG', 'A-R3'], 'costa-norte': ['A4', 'A4-estacao', 'A-R4', 'A5', 'A-PR', 'A6', 'A-BA'],
  serra: ['A-R5', 'A-R6', 'A-R7', 'A8'], safari: ['A-GN', 'A-SF', 'A-SF-parque'], tupa: ['A9', 'A-MT', 'A-LG'],
  cerrado: ['B1', 'B1-estacao', 'B-R1'], pantanal: ['B2', 'B-PA', 'B9'], roda: ['B5', 'B-R3'],
};
const REGIAO = new Map(Object.entries(REGIOES).flatMap(([r, zs]) => zs.map((z) => [z, r] as const)));
/** o tempo pode virar a cada meia hora */
const FAIXA_MIN = 30;

/** céu aberto: onde chove, passa nuvem e voa passarinho (caverna, prédio, túnel e fundo d'água não têm tempo) */
export const ceuAberto = (z: ZonaDef): boolean => ['cidade', 'rota', 'floresta', 'agua'].includes(z.tipo) && !z.submerso && !z.escuro;
/** lugar de neve: a garoa cai em flocos */
export const lugarFrio = (z: ZonaDef): boolean => z.tileset === 'pico' || z.tileset === 'geada';

/** sorteio fixo de 0 a 99: mesma região + mesma faixa de hora = mesmo tempo em qualquer aparelho e em qualquer visita */
function sorte(texto: string): number {
  let h = 2166136261; for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return (h >>> 0) % 100;
}
/** tempo da zona nos minutos `agora` (contados em hora local, já com o acerto do relógio do jogo) */
export function climaDoDia(z: ZonaDef, agora: number, periodo: Periodo): ClimaId {
  if (z.clima) return z.clima;
  const ch = CHANCES[z.tileset];
  if (!ch || !ceuAberto(z)) return 'limpo';
  let n = sorte(`${REGIAO.get(z.id) ?? z.id}/${Math.floor(agora / FAIXA_MIN)}`);
  for (const [c, p] of Object.entries(ch) as [ClimaId, number][]) {
    if ((n -= p) >= 0) continue;
    if (periodo === 'noite' && (c === 'sol' || c === 'poeira')) return 'limpo'; // de noite não faz sol nem levanta poeira
    if (c === 'nevoa' && (periodo === 'dia' || periodo === 'tarde') && !['serra', 'ferrugem', 'brejo'].includes(z.tileset)) return 'limpo'; // o sol desfaz a neblina
    return c;
  }
  return 'limpo';
}
