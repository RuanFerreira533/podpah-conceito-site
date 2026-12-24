/** Faixas de segurança como pano: cada uma é uma corrente de pontos presa nas duas pontas, que solta uma ponta, balança e cai. */

type Ponto = { x: number; y: number; ax: number; ay: number };
/** x1,y1,x2,y2 em fração da tela; `solta` diz qual ponta abre primeiro. */
type Desenho = [number, number, number, number, 0 | 1];

const NOS = 26, PASSO = 1 / 120;
const DEITADO: Desenho[] = [[-0.06, 0.1, 1.06, 0.66, 1], [-0.06, 0.86, 1.06, 0.24, 0], [-0.06, 0.4, 1.06, 0.5, 1], [0.1, -0.12, 0.98, 1.12, 0], [-0.04, 1.02, 0.8, -0.12, 1], [0.3, 1.12, 1.06, 0.02, 1]];
const EM_PE: Desenho[] = [[-0.2, 0.1, 1.2, 0.38, 1], [-0.2, 0.46, 1.2, 0.16, 0], [-0.2, 0.44, 1.2, 0.68, 1], [-0.2, 0.86, 1.2, 0.5, 0], [-0.2, 0.7, 1.2, 0.92, 1], [-0.2, 0.3, 1.2, 0.58, 0]];

export class Faixas {
  private g: CanvasRenderingContext2D;
  private faixas: { p: Ponto[]; elo: number; solta: 0 | 1; presa: [boolean, boolean]; t: number; fase: number }[] = [];
  private sobra = 0;
  private pano: HTMLImageElement;
  private w: number;
  private h: number;
  private grossura: number;
  private escala: number;
  /** 0 = sala apagada, 1 = sala acesa */
  luz = 0;

  constructor(tela: HTMLCanvasElement, pano: HTMLImageElement, w: number, h: number) {
    this.pano = pano; this.w = w; this.h = h;
    this.escala = Math.min(globalThis.devicePixelRatio || 1, 2);
    tela.width = w * this.escala; tela.height = h * this.escala;
    this.g = tela.getContext("2d")!;
    this.grossura = Math.max(46, Math.min(h * 0.088, w * 0.16));
    for (const [x1, y1, x2, y2, solta] of w > h ? DEITADO : EM_PE) {
      const p = Array.from({ length: NOS }, (_, i) => { const k = i / (NOS - 1), x = (x1 + (x2 - x1) * k) * w, y = (y1 + (y2 - y1) * k) * h + Math.sin(Math.PI * k) * h * 0.012; return { x, y, ax: x, ay: y }; });
      this.faixas.push({ p, elo: Math.hypot((x2 - x1) * w, (y2 - y1) * h) / (NOS - 1), solta, presa: [true, true], t: 0, fase: this.faixas.length * 1.7 });
    }
  }

  get total() { return this.faixas.length; }

  /** Solta uma ponta; a outra larga sozinha logo depois. */
  soltar(i: number) { const f = this.faixas[i]; f.presa[f.solta] = false; f.t = 0.0001; }

  /** Avança e desenha. Devolve false quando a última saiu da tela. */
  quadro(dt: number) {
    this.sobra = Math.min(this.sobra + dt, 0.05);
    for (; this.sobra >= PASSO; this.sobra -= PASSO) this.passo();
    const { g } = this; g.setTransform(this.escala, 0, 0, this.escala, 0, 0); g.clearRect(0, 0, this.w, this.h);
    let viva = false;
    // a primeira a cair está na frente
    for (let i = this.faixas.length - 1; i >= 0; i--) if (this.faixas[i].p.some((p) => p.y < this.h + this.grossura)) { viva = true; this.pintar(i); }
    return viva;
  }

  private passo() {
    const peso = this.h * 3.4 * PASSO * PASSO;
    for (const f of this.faixas) {
      if (!f.t) continue;
      f.t += PASSO;
      if (f.t > 0.42) f.presa[1 - f.solta] = false;
      f.p.forEach((p, i) => {
        if ((i === 0 && f.presa[0]) || (i === NOS - 1 && f.presa[1])) return;
        const vx = (p.x - p.ax) * 0.995, vy = (p.y - p.ay) * 0.995;
        p.ax = p.x; p.ay = p.y;
        // o ar empurra o pano de um lado para o outro
        p.x += vx + Math.sin(f.t * 9 + i * 0.55 + f.fase) * this.h * 0.000045; p.y += vy + peso;
      });
      for (let n = 0; n < 14; n++) for (let i = 1; i < NOS; i++) {
        const a = f.p[i - 1], b = f.p[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, k = (d - f.elo) / d;
        const fa = i === 1 && f.presa[0] ? 0 : 1, fb = i === NOS - 1 && f.presa[1] ? 0 : 1, s = fa + fb || 1;
        a.x += dx * k * (fa / s); a.y += dy * k * (fa / s); b.x -= dx * k * (fb / s); b.y -= dy * k * (fb / s);
      }
    }
  }

  private pintar(i: number) {
    const { g, pano, escala: e, grossura } = this, f = this.faixas[i], px = pano.height / grossura, solto = Math.min(1, f.t * 3);
    // anda sempre da esquerda para a direita, para o nome não ficar de ponta-cabeça
    let corrido = i * 190;
    for (let n = 1; n < NOS; n++) {
      const a = f.p[n - 1], b = f.p[n], ang = Math.atan2(b.y - a.y, b.x - a.x), comp = Math.hypot(b.x - a.x, b.y - a.y);
      // torção: a fita vira de lado enquanto cai
      const giro = 1 - solto * 0.55 * (0.5 + 0.5 * Math.sin(n * 0.42 + f.t * 7 + f.fase)), alt = grossura * giro, c = Math.cos(ang), s = Math.sin(ang);
      const larg = comp * px, de = corrido % (pano.width / 8); // a palavra se repete 8 vezes na textura
      g.setTransform(e * c, e * s, -e * s, e * c, e * a.x, e * a.y);
      g.fillStyle = "#0003"; g.fillRect(-1, -alt / 2 + 9, comp + 2, alt);
      g.drawImage(pano, de, 0, larg + 3, pano.height, -1, -alt / 2, comp + 2.5, alt);
      g.fillStyle = `rgba(8,7,11,${(0.2 * (1 - this.luz) + (1 - giro) * 0.7).toFixed(3)})`; g.fillRect(-1, -alt / 2, comp + 2.5, alt);
      corrido += larg;
    }
  }
}
