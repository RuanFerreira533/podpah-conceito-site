/** Geometria da tira de papel que se solta quando alguém puxa. Coordenadas locais: u segue o puxão, v é o lado. */
export type Lingua = { x: number; y: number; ang: number; larg: number; semente: number };

/** Serrilha repetível: mesma semente e mesma posição dão sempre o mesmo dente. */
export const dente = (n: number, s: number) => {
  const r = Math.sin(n * 127.1 + s * 311.7) * 43758.5453;
  return (r - Math.floor(r)) * 2 - 1;
};

/** Meia largura do rasgo na distância u: ponta fina que abre e depois ondula. */
export function meia(l: Lingua, u: number, lado: 1 | -1) {
  const s = l.semente + lado * 3.7, abre = 1 - Math.exp(-u / (l.larg * 0.62));
  const onda = Math.sin(u / (l.larg * 1.7) + s) * 0.16 + Math.sin(u / (l.larg * 0.61) + s * 2) * 0.07;
  return l.larg * abre * (1 + onda);
}

/** Contorno da tira de 0 até `ate`. `fim` serrilha a ponta de lá, quando o pedaço se solta. */
export function contorno(l: Lingua, ate: number, folga = 0, fim = false): [number, number][] {
  const passo = Math.max(7, l.larg / 13), n = Math.max(2, Math.ceil(ate / passo)), ida: [number, number][] = [], volta: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const u = Math.min(ate, i * passo), k = folga ? 41 : 0;
    const a = meia(l, u, -1) + folga * (0.55 + 0.45 * dente(i, l.semente + 5 + k)) + dente(i, l.semente + k) * l.larg * 0.045;
    const b = meia(l, u, 1) + folga * (0.55 + 0.45 * dente(i, l.semente + 9 + k)) + dente(i, l.semente + 1 + k) * l.larg * 0.045;
    ida.push([u - (i ? 0 : folga), -Math.max(0, a)]);
    volta.unshift([u - (i ? 0 : folga), Math.max(0, b)]);
  }
  const ponta: [number, number][] = [];
  if (fim) {
    const w = meia(l, ate, -1) + meia(l, ate, 1);
    for (let i = 1; i < 9; i++) ponta.push([ate + folga + (Math.sin((i / 9) * Math.PI) * 0.5 + dente(i, l.semente + 20) * 0.22) * l.larg * 0.55, -meia(l, ate, -1) + (w * i) / 9]);
  }
  return [...ida, ...ponta, ...volta];
}

export const naLingua = (l: Lingua, ate: number, x: number, y: number) => {
  const c = Math.cos(l.ang), s = Math.sin(l.ang), dx = x - l.x, dy = y - l.y, u = dx * c + dy * s, v = dy * c - dx * s;
  return u >= 0 && u <= ate && v > -meia(l, u, -1) && v < meia(l, u, 1);
};

/** Mapa leve do que já foi arrancado, para não ler pixels da tela. */
export class Furos {
  readonly c = 64; readonly l = 40; private m = new Uint8Array(64 * 40); private n = 0;
  private w: number; private h: number;
  constructor(w: number, h: number) { this.w = w; this.h = h; }
  marcar(dentro: (x: number, y: number) => boolean) {
    for (let j = 0; j < this.l; j++) for (let i = 0; i < this.c; i++) {
      const k = j * this.c + i;
      if (!this.m[k] && dentro(((i + 0.5) / this.c) * this.w, ((j + 0.5) / this.l) * this.h)) { this.m[k] = 1; this.n++; }
    }
  }
  tem(x: number, y: number) {
    const i = Math.floor((x / this.w) * this.c), j = Math.floor((y / this.h) * this.l);
    return i >= 0 && j >= 0 && i < this.c && j < this.l && this.m[j * this.c + i] === 1;
  }
  get parte() { return this.n / this.m.length; }
}
