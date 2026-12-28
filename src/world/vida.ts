/**
 * Vida miúda do mapa: borboleta de flor em flor, passarinho que levanta voo quando alguém chega perto, bando cruzando o
 * céu, pétala caindo do ipê, vaga-lume de noite, caranguejo que se enterra, peixe pulando, morcego na caverna, cardume
 * no fundo do mar. É só enfeite: não ocupa tile, não barra passo, não usa o rng do save, e a chuva manda os bichos
 * embora. Em qualidade 'Celular' aparece menos bicho por vez. Desenhos em vida-desenhos.ts.
 */
import { TILE, TELA_W, TELA_H } from '../core/tipos';
import { jogo, periodo } from '../core/estado';
import { cosmetico } from '../core/rng';
import { ceuAberto, lugarFrio } from '../data/climas';
import { M } from './vivo';
import { Pix } from './pixel';
import * as D from './vida-desenhos';

/** um bicho (ou um punhado deles) em cena; `passo` roda por quadro e devolve false quando ele foi embora */
interface Vivo { passo(): boolean; tirar(): void }
interface Regra { faz: () => Vivo | null; /** quantos ao mesmo tempo no PC e no celular */ max: [number, number]; /** intervalo entre um e outro, em quadros */ cada: [number, number]; quando: () => boolean; /** já está lá quando a cortina abre */ desde?: boolean; t: number; vivos: Vivo[] }

const entre = (a: number, b: number) => a + (b - a) * cosmetico();
const inteiro = (a: number, b: number) => Math.floor(entre(a, b + 1));
const um = <T>(xs: readonly T[]): T => xs[Math.floor(cosmetico() * xs.length)];
const cam = () => M.cena;
/** o ponto (px do mapa) está na tela, com folga `m`? */
const naVista = (x: number, y: number, m = 0) => x >= cam().camX - m && y >= cam().camY - m && x < cam().camX + TELA_W + m && y < cam().camY + TELA_H + m;
const longeDoJogador = (x: number, y: number) => Math.hypot(x - M.jog.px - 8, y - M.jog.py - 10);
/** tile sorteado dentro da tela que passa em `serve` */
function tileNaVista(serve: (x: number, y: number) => boolean, tentativas = 24): [number, number] | null {
  for (let i = 0; i < tentativas; i++) { const x = Math.floor((cam().camX + entre(8, TELA_W - 8)) / TILE), y = Math.floor((cam().camY + entre(12, TELA_H - 8)) / TILE); if (serve(x, y)) return [x, y]; }
  return null;
}
const sombra = (t: 'p' | 'm' | 'g') => new Pix([D.SOMBRAS[t]], D.COR_SOMBRA, cam().sprites);
const alguemEm = (x: number, y: number) => M.npcs.some((n) => n.ator.visivel && Math.abs(n.ator.x - x) + Math.abs(n.ator.y - y) <= 1) || !!M.zv.objeto(x, y);

/* ------------------------------ do ar ------------------------------ */
function borboleta(cores: string[]): Vivo {
  const p = new Pix(D.BORBOLETA, D.CORES_BORBOLETA[um(cores)], cam().ar), s = sombra('p');
  let x = cam().camX + entre(10, TELA_W - 10), y = cam().camY + entre(20, TELA_H - 10), alt = 9, ang = entre(0, 6.28), ax = x, ay = y, t = inteiro(0, 99), pouso = 0, voltas = inteiro(5, 9), susto = 0;
  const alvo = () => { if (--voltas < 0) { ax = cam().camX + (cosmetico() < 0.5 ? -60 : TELA_W + 60); ay = y + entre(-50, 50); } else { ax = cam().camX + entre(10, TELA_W - 10); ay = cam().camY + entre(24, TELA_H - 8); } };
  alvo();
  return {
    passo() {
      t++;
      if (longeDoJogador(x, y) < 22 && !susto) { susto = 50; pouso = 0; ax = x + (x - M.jog.px - 8) * 3 + entre(-20, 20); ay = y + (y - M.jog.py - 10) * 3; }
      if (susto) susto--;
      if (pouso > 0) { pouso--; alt += (0 - alt) * 0.2; p.quadro(Math.floor(t / 16)); if (!pouso) alvo(); } else {
        const dx = ax - x, dy = ay - y, d = Math.hypot(dx, dy), v = susto ? 1.25 : 0.6;
        // voo aos solavancos: a rota muda um pouco a cada batida de asa
        if (t % 9 === 0) ang = Math.atan2(dy, dx) + entre(-1.1, 1.1);
        x += Math.cos(ang) * v; y += Math.sin(ang) * v * 0.8; alt += (9 + Math.sin(t * 0.17) * 3 - alt) * 0.15;
        p.quadro(Math.floor(t / (susto ? 2 : 4)));
        if (d < 8) { if (voltas >= 0 && cosmetico() < 0.6) pouso = inteiro(50, 170); else alvo(); }
      }
      p.pos(x - 2, y - alt - 4); s.pos(x - 1, y, 1);
      return naVista(x, y, 90) && (voltas >= 0 || naVista(x, y, 30));
    },
    tirar() { p.remover(); s.remover(); },
  };
}
/** libélula: para no ar e dispara em linha reta */
function libelula(): Vivo {
  const p = new Pix(D.LIBELULA, um(D.CORES_LIBELULA), cam().ar), s = sombra('p');
  let x = cam().camX + entre(10, TELA_W - 10), y = cam().camY + entre(30, TELA_H - 10), vx = 0, vy = 0, t = 0, parada = 30, vida = inteiro(700, 1300), lado = 0;
  return {
    passo() {
      t++; vida--;
      if (parada > 0) { parada--; vx *= 0.7; vy *= 0.7; if (!parada) { const a = entre(0, 6.28); vx = Math.cos(a) * 2; vy = Math.sin(a) * 1.4; lado = vx < 0 ? 2 : 0; if (vida < 0) { vx = vx < 0 ? -2.4 : 2.4; vy = -0.8; } } } else if (vida > 0 && cosmetico() < 0.045) parada = inteiro(24, 90);
      x += vx; y += vy;
      p.pos(x - 4, y - 13 + Math.sin(t * 0.2)).quadro(lado + (t >> 1) % 2); s.pos(x - 1, y, 1);
      if (!naVista(x, y, 24)) { if (vida < 0) return false; vx = -vx; vy = -vy; lado = vx < 0 ? 2 : 0; x += vx * 2; y += vy * 2; }
      return naVista(x, y, 60);
    },
    tirar() { p.remover(); s.remover(); },
  };
}
/** bando em V cruzando a tela, com a sombra correndo no chão */
function bando(especies: string[]): Vivo {
  const cor = um(especies), casal = cor === 'arara', n = casal ? 2 : cor === 'urubu' ? inteiro(1, 3) : inteiro(3, 7), dir = cosmetico() < 0.5 ? 1 : -1, v = cor === 'andorinha' ? 2.1 : casal ? 1.35 : 1.2;
  const xs = Array.from({ length: n }, (_, i) => { const f = Math.ceil(i / 2), l = i % 2 ? 1 : -1; return { p: new Pix(D.EM_VOO, D.CORES_VOO[cor], cam().ar), s: sombra('m'), dx: -f * (casal ? 12 : 13) * dir, dy: casal ? i * 9 : f * 8 * l, f: inteiro(0, 30) }; });
  let x = dir > 0 ? cam().camX - 20 : cam().camX + TELA_W + 20, y = cam().camY + entre(26, TELA_H - 50), t = 0;
  const vy = entre(-0.16, 0.16);
  return {
    passo() {
      t++; x += v * dir; y += vy;
      for (const b of xs) {
        // bate asa em rajadas e plana entre uma e outra
        const c = (t + b.f) % 84, q = c < 56 ? [0, 1, 2, 1][(c >> 2) % 4] : 1, bx = x + b.dx, by = y + b.dy + Math.sin((t + b.f) * 0.05) * 1.5;
        b.p.pos(bx - 4, by - 3).quadro(q + (dir < 0 ? 3 : 0)); b.s.pos(bx + 6, by + 40, 1);
      }
      const fim = x + xs[n - 1].dx;
      return dir > 0 ? fim < cam().camX + TELA_W + 60 : fim > cam().camX - 60;
    },
    tirar() { for (const b of xs) { b.p.remover(); b.s.remover(); } },
  };
}
/** gavião, urubu ou condor rodando na térmica, bem alto */
function planador(cor: string): Vivo {
  const p = new Pix(D.PLANANDO, D.CORES_PLANANDO[cor], cam().ar), s = sombra('g');
  const cx = cam().camX + entre(70, TELA_W - 70), cy = cam().camY + entre(60, TELA_H - 40), r = entre(38, 62), g = cosmetico() < 0.5 ? 1 : -1;
  let t = 0, a = entre(0, 6.28), foge = 0; const dura = inteiro(700, 1200);
  return {
    passo() {
      t++; a += 0.011 * g; if (t > dura) foge += 1.1;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.55 - foge;
      p.pos(x - 6, y - 4).quadro((t >> 5) % 2); s.pos(x + 10, y + 46, 1);
      return y > cam().camY - 60 && naVista(cx, cy, 180);
    },
    tirar() { p.remover(); s.remover(); },
  };
}

/* ------------------------------ passarinhos no chão ------------------------------ */
function passarinhos(especies: string[]): Vivo | null {
  const cor = D.CORES_PASSARINHO[um(especies)], areia = cor === D.CORES_PASSARINHO.gaivota;
  const serve = (x: number, y: number) => M.zv.chao(x, y) && (areia ? ';' : '.,:%').includes(M.zv.ch(x, y)) && !alguemEm(x, y) && !cam().sobCopa(x, y);
  const lugar = tileNaVista((x, y) => serve(x, y) && longeDoJogador(x * TILE + 8, y * TILE + 8) > 62); if (!lugar) return null;
  let susto = false;
  const bs = Array.from({ length: inteiro(1, 3) }, (_, i) => {
    const gx = lugar[0] * TILE + 8 + (i ? entre(-15, 15) : 0), gy = lugar[1] * TILE + 12 + (i ? entre(-9, 9) : 0);
    if (i && !serve(Math.floor(gx / TILE), Math.floor((gy - 2) / TILE))) return null;
    const de = cosmetico() < 0.5 ? 1 : -1; // de que lado ele chega
    return { p: new Pix(D.PASSARINHO, cor, cam().ar), s: sombra('p'), gx, gy, x: gx - de * 190, y: gy - 20, alt: 74, lado: de, estado: 'chega' as 'chega' | 'chao' | 'foge', t: -i * 14, espera: inteiro(30, 80), bica: 0, pulo: 0, vx: 0, atraso: inteiro(2, 14), fica: inteiro(900, 2000) };
  }).filter((b) => !!b);
  const vista = (b: (typeof bs)[number], q: number) => b.p.quadro(q + (b.lado < 0 ? 5 : 0));
  return {
    passo() {
      let resta = false;
      if (!susto) for (const b of bs) if (b.estado === 'chao' && (longeDoJogador(b.x, b.y) < 36 || --b.fica < 0)) { susto = true; break; }
      for (const b of bs) {
        b.t++;
        if (b.estado === 'chega') {
          if (susto) { b.estado = 'foge'; b.vx = b.lado * 2; continue; }
          if (b.t < 0) { resta = true; continue; }
          const k = Math.min(1, b.t / 92), e = 1 - (1 - k) * (1 - k);
          b.x = b.gx - b.lado * 190 * (1 - e); b.y = b.gy - 20 * (1 - e); b.alt = 74 * (1 - e);
          vista(b, k > 0.86 ? 3 : 2 + ((b.t >> 2) % 2)); resta = true;
          if (k === 1) { b.estado = 'chao'; b.alt = 0; vista(b, 0); cam().sprites.append(b.p.el); }
        } else if (b.estado === 'chao') {
          resta = true;
          if (susto && --b.atraso <= 0) { b.estado = 'foge'; b.lado = b.x < M.jog.px + 8 ? -1 : 1; b.vx = b.lado * entre(1.5, 2.1); cam().ar.append(b.p.el); } else if (b.pulo > 0) { b.pulo--; const nx = b.x + b.vx; if (serve(Math.floor(nx / TILE), Math.floor((b.y - 2) / TILE))) b.x = nx; b.alt = Math.sin((b.pulo / 9) * Math.PI) * 3; vista(b, 0); } else if (b.bica > 0) { b.bica--; vista(b, (b.bica >> 3) % 2); } else if (--b.espera <= 0) {
            b.espera = inteiro(24, 110); const q = cosmetico();
            if (q < 0.45) b.bica = 8 * inteiro(2, 5); else if (q < 0.8) { if (cosmetico() < 0.4) b.lado = -b.lado; b.vx = b.lado * 0.7; b.pulo = 9; } else vista(b, 4);
          }
        } else { b.x += b.vx; b.y -= 0.55; b.alt += 1.15; vista(b, 2 + ((b.t >> 1) % 2)); if (naVista(b.x, b.y - b.alt, 24)) resta = true; }
        b.p.pos(b.x - 4, b.y - 7 - b.alt, b.y + 2); b.s.pos(b.x - 1, b.y, 1);
      }
      return resta && bs.some((b) => naVista(b.x, b.y, 230));
    },
    tirar() { for (const b of bs) { b.p.remover(); b.s.remover(); } },
  };
}

/* ------------------------------ pétalas, folhas, brasas ------------------------------ */
/** cores do que cai de cada árvore florida */
const PETALAS: Record<string, D.Paleta> = { 'ipe-roxo': { a: '#d98bff', b: '#9a45d8' }, 'ipe-amarelo': { a: '#ffe45a', b: '#e89a1c' }, 'ipe-rosa': { a: '#ffb0d8', b: '#e0609c' }, 'ipe-branco': { a: '#ffffff', b: '#cfd8ea' }, ipe: { a: '#ffe45a', b: '#e89a1c' } };
const FOLHAS: Record<string, D.Paleta> = { mata: { a: '#9be35a', b: '#3f9a3a' }, costa: { a: '#a6e85a', b: '#4aa83e' }, serra: { a: '#d8b04a', b: '#9a6a2a' }, cerrado: { a: '#f0c040', b: '#b87a24' }, planalto: { a: '#d98bff', b: '#8a3cc8' }, pantanal: { a: '#c8d84a', b: '#6a8a2a' }, brejo: { a: '#b07ad8', b: '#5a3a88' } };
interface Copa { x: number; y: number; cor: D.Paleta; petala: boolean }
/** copas de onde algo pode cair: ipês do catálogo e árvores do mapa (`T`, `t`) */
function copasDaZona(): Copa[] {
  const z = M.zv.def, out: Copa[] = [];
  for (const o of z.objetos ?? []) { const n = Object.keys(PETALAS).find((k) => o.o.startsWith(k)); if (n) for (let i = 0; i < 4; i++) out.push({ x: o.x * TILE + 8, y: o.y * TILE - 14, cor: PETALAS[n], petala: true }); }
  const f = FOLHAS[z.tileset];
  if (f) z.mapaChars.forEach((l, y) => { for (let x = 0; x < l.length; x++) if (l[x] === 'T' || l[x] === 't') { const baixo = z.mapaChars[y + 1]?.[x] ?? 'T'; if (!'Tt#'.includes(baixo)) out.push({ x: x * TILE + 8, y: y * TILE - 10, cor: f, petala: false }); } });
  return out;
}
let copas: Copa[] = [];
function petala(): Vivo | null {
  let c: Copa | undefined; for (let i = 0; i < 14 && !c; i++) { const k = um(copas); if (k && naVista(k.x, k.y, 6)) c = k; }
  if (!c) return null;
  const p = new Pix(c.petala ? D.PETALA : D.FOLHINHA, c.cor, cam().ar), x0 = c.x + entre(-13, 13), y0 = c.y + entre(-8, 8), chao = c.y + entre(24, 34), v = entre(0.2, 0.36), f = entre(0, 6.28), vento = entre(0.05, 0.2);
  let t = 0;
  return {
    passo() { t++; const y = Math.min(chao, y0 + t * v), pousou = y >= chao; p.pos(x0 + Math.min(t, (chao - y0) / v) * vento + Math.sin(t * 0.055 + f) * 5 * (pousou ? 0 : 1), y); if (!pousou) p.quadro(Math.floor(t / 13)); return t < (chao - y0) / v + 46; },
    tirar() { p.remover(); },
  };
}
/** tiles de lava da zona (objetos `lava` e `poco-lava`) */
let lavas: [number, number][] = [];
function brasa(): Vivo | null {
  let c: [number, number] | undefined; for (let i = 0; i < 14 && !c; i++) { const k = um(lavas); if (k && naVista(k[0], k[1], 4)) c = k; }
  if (!c) return null;
  const p = new Pix(D.BRASA, D.COR_BRASA, cam().ar), x = c[0] + entre(2, 14), y = c[1] + entre(2, 14), v = entre(0.28, 0.6), f = entre(0, 6.28), dura = inteiro(50, 110); let t = 0;
  return { passo() { t++; p.pos(x + Math.sin(t * 0.09 + f) * 4, y - t * v).quadro(Math.min(2, Math.floor((t / dura) * 3))); return t < dura; }, tirar() { p.remover(); } };
}

/* ------------------------------ noite ------------------------------ */
function vagalume(): Vivo {
  const p = new Pix(D.VAGALUME, D.COR_VAGALUME, cam().ar), ciclo = inteiro(120, 210), f = inteiro(0, 200);
  let x = cam().camX + entre(0, TELA_W), y = cam().camY + entre(10, TELA_H), a = entre(0, 6.28), t = f;
  return {
    passo() {
      t++; const k = t % ciclo, q = k < 12 ? 1 : k < 58 ? 2 : k < 72 ? 1 : 0;
      if (t % 20 === 0) a += entre(-0.9, 0.9);
      x += Math.cos(a) * 0.24; y += Math.sin(a) * 0.17;
      // apagado e longe: reaparece por onde o jogador está passando
      if (!q && !naVista(x, y, 10)) { x = cam().camX + entre(0, TELA_W); y = cam().camY + entre(10, TELA_H); }
      p.quadro(q).pos(x - 2, y - 2 + Math.sin(t * 0.05) * 2);
      return true;
    },
    tirar() { p.remover(); },
  };
}
function morcego(): Vivo {
  const p = new Pix(D.MORCEGO, D.COR_MORCEGO, cam().ar), dir = cosmetico() < 0.5 ? 1 : -1, v = entre(1.3, 1.9), y0 = cam().camY + entre(20, TELA_H - 40); let x = dir > 0 ? cam().camX - 14 : cam().camX + TELA_W + 14, t = 0;
  return { passo() { t++; x += v * dir; p.pos(x - 4, y0 + Math.sin(t * 0.09) * 16 + Math.sin(t * 0.31) * 3).quadro((t >> 2) % 2); return dir > 0 ? x < cam().camX + TELA_W + 30 : x > cam().camX - 30; }, tirar() { p.remover(); } };
}

/* ------------------------------ areia, pedra e água ------------------------------ */
/** bicho que corre em arrancadas e se esconde quando alguém chega: caranguejo na areia, calango na pedra */
function corredor(tipo: 'caranguejo' | 'calango'): Vivo | null {
  const cr = tipo === 'caranguejo', chao = cr ? ';' : '.%:', serve = (x: number, y: number) => chao.includes(M.zv.ch(x, y)) && M.zv.chao(x, y) && !alguemEm(x, y);
  const l = tileNaVista((x, y) => serve(x, y) && serve(x + 1, y) && longeDoJogador(x * TILE + 8, y * TILE + 8) > 48); if (!l) return null;
  const p = new Pix(cr ? D.CARANGUEJO : D.CALANGO, cr ? D.COR_CARANGUEJO : D.COR_CALANGO, cam().sprites);
  let x = l[0] * TILE + 8, t = 0, dir = cosmetico() < 0.5 ? 1 : -1, corre = 0, some = 0, vida = inteiro(700, 1500); const y = l[1] * TILE + entre(8, 14);
  return {
    passo() {
      t++; vida--;
      const d = longeDoJogador(x, y);
      if (cr && t < 26) { p.quadro(t < 13 ? 3 : 2).pos(x - 4, y - 6, y); return true; } // sai da areia
      if (some) { if (cr) { p.quadro(++some < 14 ? 2 : 3).pos(x - 4, y - 6, y); return some < 30; } x += dir * 2.6; p.quadro(((t >> 1) % 2) + (dir < 0 ? 3 : 0)).pos(x - 5, y - 4, y); return ++some < 60 && serve(Math.floor(x / TILE), l[1]); }
      if (d < (cr ? 30 : 40) || vida < 0) { some = 1; dir = x < M.jog.px + 8 ? -1 : 1; return true; }
      if (corre > 0) { corre--; const nx = x + dir * (cr ? 0.55 : 1.5); if (serve(Math.floor(nx / TILE), l[1])) x = nx; else dir = -dir; } else if (cosmetico() < 0.02) { corre = inteiro(cr ? 14 : 8, cr ? 60 : 22); if (cosmetico() < 0.5) dir = -dir; }
      p.quadro(cr ? (corre ? (t >> 2) % 2 : 0) : (corre ? (t >> 1) % 2 : 2) + (dir < 0 ? 3 : 0)).pos(x - (cr ? 4 : 5), y - (cr ? 6 : 4), y);
      return naVista(x, y, 60);
    },
    tirar() { p.remover(); },
  };
}
const RODA = [['.www.', 'w...w', '.www.'], ['..wwwww..', '.w.....w.', 'w.......w', '.w.....w.', '..wwwww..'], ['...w.w...', '.w.....w.', '.........', '.w.....w.', '...w.w...']];
/** rodinhas na água: onde o peixe pulou, onde a gota caiu */
const rodela = (x: number, y: number, pai = cam().sprites) => { const ps = RODA.map((g) => new Pix([g], { w: '#e8f8ffb8' }, pai).ver(false)); let t = 0; return { passo() { const q = Math.floor(t++ / 8); ps.forEach((p, i) => p.ver(i === q).pos(x - (p.w >> 1), y - (p.h >> 1), 2)); return q < 3; }, tirar() { for (const p of ps) p.remover(); } }; };
function peixe(boto = false): Vivo | null {
  const l = tileNaVista((x, y) => M.zv.agua(x, y) && M.zv.agua(x - 1, y) && M.zv.agua(x + 1, y) && longeDoJogador(x * TILE + 8, y * TILE + 8) > 30, 30); if (!l) return null;
  const dir = cosmetico() < 0.5 ? 1 : -1, x0 = l[0] * TILE + 8, y0 = l[1] * TILE + 9, p = new Pix(boto ? D.BOTO : D.PEIXE, boto ? D.COR_BOTO : um(D.CORES_PEIXE), cam().sprites), dura = boto ? 66 : 28, lado = dir < 0 ? 3 : 0; let t = 0;
  const ondas: Vivo[] = [rodela(x0, y0)];
  return {
    passo() {
      t++; const k = t / dura;
      if (t <= dura) { const q = k < 0.3 ? 0 : k < 0.68 ? 1 : 2; if (boto) p.quadro(q + lado).pos(x0 + dir * k * 18 - 7, y0 - 5, y0); else p.quadro(q + lado).pos(x0 + dir * k * 15 - 4, y0 - 3 - Math.sin(k * Math.PI) * 11, y0 + 6); }
      if (t === dura) { p.ver(false); ondas.push(rodela(x0 + dir * (boto ? 18 : 15), y0)); }
      for (let i = ondas.length - 1; i >= 0; i--) if (!ondas[i].passo()) { ondas[i].tirar(); ondas.splice(i, 1); }
      return t < dura || ondas.length > 0;
    },
    tirar() { p.remover(); for (const o of ondas) o.tirar(); },
  };
}
/** gota que pinga do teto da caverna */
function gota(): Vivo | null {
  const l = tileNaVista((x, y) => M.zv.chao(x, y) || M.zv.agua(x, y)); if (!l) return null;
  const p = new Pix(D.GOTA, { b: '#5f8fc8', w: '#d8f0ff' }, cam().ar), x = l[0] * TILE + entre(3, 13), y = l[1] * TILE + entre(6, 14); let t = 0, onda: Vivo | null = null;
  return { passo() { t++; if (!onda) { const a = 90 - t * t * 0.16; p.pos(x, y - a); if (a <= 0) { p.ver(false); onda = rodela(x, y); } return true; } return onda.passo(); }, tirar() { p.remover(); onda?.tirar(); } };
}
/** cardume no fundo do mar: vira todo mundo junto e foge de quem mergulha perto */
function cardume(): Vivo {
  const cor = um(D.CORES_CARDUME), n = inteiro(6, 11), dir0 = cosmetico() < 0.5 ? 1 : -1; let dir = dir0, x = dir > 0 ? cam().camX - 30 : cam().camX + TELA_W + 30, y = cam().camY + entre(24, TELA_H - 24), v = 0.7, t = 0;
  const xs = Array.from({ length: n }, () => ({ p: new Pix(D.PEIXINHO, cor, cam().ar), dx: entre(-26, 26), dy: entre(-13, 13), f: entre(0, 6.28) }));
  return {
    passo() {
      t++; const d = longeDoJogador(x, y); if (d < 46) { v = 2; y += y < M.jog.py + 8 ? -0.6 : 0.6; } else v += (0.7 - v) * 0.03;
      x += v * dir;
      for (const b of xs) b.p.quadro(((t + Math.floor(b.f * 9)) >> 3) % 2 + (dir < 0 ? 2 : 0)).pos(x + b.dx * (1 + (v - 0.7) * 0.2) + Math.sin(t * 0.03 + b.f) * 4, y + b.dy + Math.sin(t * 0.05 + b.f) * 3);
      return dir > 0 ? x < cam().camX + TELA_W + 70 : x > cam().camX - 70;
    },
    tirar() { for (const b of xs) b.p.remover(); },
  };
}
/** fio de bolhas subindo do fundo */
function bolhas(): Vivo {
  const x = cam().camX + entre(12, TELA_W - 12), y = cam().camY + entre(70, TELA_H), ps = Array.from({ length: 4 }, (_, i) => ({ p: new Pix([['.ww.', 'w..w', 'w..w', '.ww.'], ['....', '.ww.', '.ww.', '....']], { w: '#e8fbffb8' }, cam().ar).quadro(i ? 1 : 0).ver(false), t: -i * 13 })); let t = 0;
  return { passo() { t++; for (const b of ps) { b.t++; if (b.t >= 0) b.p.ver(b.t < 110).pos(x + Math.sin(b.t * 0.12) * 3, y - b.t * 0.75); } return t < 160; }, tirar() { for (const b of ps) b.p.remover(); } };
}

/* ------------------------------ quem mora onde ------------------------------ */
interface Morada { borboletas?: string[]; libelulas?: boolean; chao?: string[]; bandos?: string[]; planador?: string; vagalumes?: number; corredor?: 'caranguejo' | 'calango' }
const MORADAS: Record<string, Morada> = {
  costa: { borboletas: ['amarela', 'branca', 'laranja'], chao: ['rolinha', 'canario'], bandos: ['gaivota', 'gaivota', 'garca'], vagalumes: 7, corredor: 'caranguejo' },
  mata: { borboletas: ['azul', 'azul', 'laranja', 'amarela'], chao: ['sabia', 'rolinha'], bandos: ['maritaca', 'maritaca', 'arara'], vagalumes: 13 },
  serra: { borboletas: ['branca', 'laranja'], chao: ['ticotico', 'sabia'], bandos: ['andorinha', 'maritaca'], vagalumes: 9 },
  cerrado: { borboletas: ['amarela', 'laranja'], chao: ['canario', 'queroquero', 'rolinha'], bandos: ['arara', 'arara', 'maritaca'], vagalumes: 8, corredor: 'calango' },
  chapada: { borboletas: ['laranja'], bandos: ['arara', 'andorinha'], planador: 'gaviao', corredor: 'calango' },
  pantanal: { borboletas: ['amarela', 'branca'], libelulas: true, chao: ['queroquero'], bandos: ['garca', 'garca', 'guara', 'arara'], vagalumes: 14 },
  brejo: { borboletas: ['roxa'], libelulas: true, planador: 'urubu', vagalumes: 15 },
  planalto: { borboletas: ['roxa', 'branca', 'amarela'], chao: ['canario', 'sabia'], bandos: ['arara', 'andorinha'], vagalumes: 9 },
  ferrugem: { chao: ['pombo'], planador: 'urubu' },
  pico: { chao: ['ticotico'], planador: 'condor' },
  geada: { chao: ['ticotico'], planador: 'gaviao' },
};

let regras: Regra[] = [];
const seco = () => !['chuva', 'garoa'].includes(cam().tempo) || lugarFrio(M.zv.def), claro = () => periodo() !== 'noite', escuro = () => periodo() === 'noite';
const regra = (faz: Regra['faz'], max: [number, number], cada: [number, number], quando: () => boolean, desde = false) => regras.push({ faz, max, cada, quando, desde, t: inteiro(cada[0] * 0.2, cada[1] * 0.6), vivos: [] });

/** monta a vida da zona que acabou de abrir (a câmera já está no lugar e a cortina ainda fechada) */
export function entrarVida() {
  sairVida(); copas = []; lavas = [];
  const z = M.zv.def; if (cam().debug || ['interior', 'ginasio'].includes(z.tipo)) return;
  const tem = (cs: string) => z.mapaChars.some((l) => [...l].some((c) => cs.includes(c)));
  if (z.submerso) { regra(cardume, [2, 1], [240, 620], () => true, true); regra(bolhas, [3, 2], [50, 170], () => true, true); return; }
  if (z.tipo === 'caverna') {
    for (const o of z.objetos ?? []) if (/^(lava|poco-lava)/.test(o.o)) lavas.push([o.x * TILE, o.y * TILE]);
    if (lavas.length) regra(brasa, [16, 8], [6, 20], () => true, true); else regra(gota, [3, 2], [50, 190], () => true);
    regra(morcego, [2, 1], [420, 1300], () => true); return;
  }
  if (!ceuAberto(z)) return;
  const m = MORADAS[z.tileset] ?? {}, dia = () => claro() && seco(), agua = tem('~dw');
  if (m.borboletas) regra(() => borboleta(m.borboletas!), [4, 2], [200, 700], dia, true);
  if (m.libelulas && agua) regra(libelula, [2, 1], [240, 900], dia, true);
  if (m.chao) regra(() => passarinhos(m.chao!), [2, 1], [260, 900], dia);
  if (m.corredor === 'caranguejo' && tem(';')) { regra(() => corredor('caranguejo'), [2, 1], [240, 800], () => seco(), true); regra(() => passarinhos(['gaivota']), [1, 1], [500, 1500], dia); }
  if (m.corredor === 'calango') regra(() => corredor('calango'), [2, 1], [300, 900], dia, true);
  if (m.bandos) regra(() => bando(m.bandos!), [1, 1], [900, 2400], dia);
  if (m.planador) regra(() => planador(m.planador!), [1, 1], [500, 1700], dia, true);
  if (m.vagalumes) regra(vagalume, [m.vagalumes, Math.ceil(m.vagalumes / 2)], [8, 50], () => escuro() && seco(), true);
  if (agua) regra(() => peixe(), [1, 1], [300, 1000], seco);
  if (z.id === 'X-EA' || z.id === 'A-MG') regra(() => peixe(true), [1, 1], [500, 1500], () => true);
  copas = copasDaZona();
  if (copas.length) regra(petala, [copas.some((c) => c.petala) ? 7 : 4, 2], [26, 120], () => true, true);
}
export function sairVida() { for (const r of regras) for (const v of r.vivos) v.tirar(); regras = []; }
/** um quadro de vida; roda junto com o mapa (menu, fala e batalha param tudo) */
export function atualizarVida() {
  const leve = jogo.opcoes.qualidade === 'celular' ? 1 : 0;
  for (const r of regras) {
    const pode = r.quando();
    for (let i = r.vivos.length - 1; i >= 0; i--) if (!r.vivos[i].passo()) { r.vivos[i].tirar(); r.vivos.splice(i, 1); }
    if (r.desde && pode) { r.desde = false; for (let i = Math.ceil(r.max[leve] / 2); i > 0; i--) { const v = r.faz(); if (v) r.vivos.push(v); } }
    if (pode && r.vivos.length < r.max[leve] && --r.t <= 0) { r.t = inteiro(...r.cada); const v = r.faz(); if (v) r.vivos.push(v); }
  }
}
/** começou a chover ou amanheceu: quem não combina mais com a hora some aos poucos, um por vez */
export function recolherVida() { for (const r of regras) if (r.vivos.length && !r.quando()) r.vivos.pop()!.tirar(); }
/** quantos bichos estão em cena, por regra (testes) */
export const contarVida = (): number[] => regras.map((r) => r.vivos.length);
