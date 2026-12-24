/** Fita com física simples (Verlet). Unidade: 1 = altura da tela; y para baixo; origem no centro. */
const N = 120;
const SEM = Math.floor(N * 0.52); // elo que arrebenta

export class Fita {
  largura = 0.19;
  dados = new Float32Array((N * 2 + 4) * 6);
  n = 0;
  rompida = false;
  private p = new Float32Array(N * 2);
  private a = new Float32Array(N * 2);
  private giro = new Float32Array(N);
  private vgiro = new Float32Array(N);
  private passo = 0;
  private t = 0;
  private dir = [1, 0];
  private resto = 0;

  constructor(aspecto: number) {
    if (aspecto < 1) this.largura = 0.105;
    const ang = aspecto < 1 ? -0.3 : -0.16;
    this.dir = [Math.cos(ang), Math.sin(ang)];
    const comp = (aspecto + this.largura * 3) / this.dir[0];
    this.passo = comp / (N - 1);
    for (let i = 0; i < N; i++) {
      const s = i * this.passo - comp / 2;
      this.p[i * 2] = s * this.dir[0];
      this.p[i * 2 + 1] = s * this.dir[1] + 0.055;
    }
    this.a.set(this.p);
  }

  romper() {
    if (this.rompida) return;
    this.rompida = true;
    this.t = 0;
    const [dx, dy] = this.dir;
    for (let i = 0; i < N; i++) {
      const lado = i <= SEM ? -1 : 1;
      const perto = Math.exp(-Math.abs(i - SEM) / 16);
      const r = Math.sin(i * 12.9898) * 43758.5453;
      const al = (r - Math.floor(r) - 0.5) * 2;
      const vx = lado * dx * (0.026 + perto * 0.012) - dy * al * 0.002;
      const vy = lado * dy * (0.026 + perto * 0.012) - perto * 0.016 * lado + al * 0.0015;
      this.a[i * 2] = this.p[i * 2] - vx;
      this.a[i * 2 + 1] = this.p[i * 2 + 1] - vy;
      this.vgiro[i] = lado * (perto * 0.13 + 0.012) + al * 0.006;
    }
  }

  private simular() {
    const { p, a, giro, vgiro } = this;
    for (let i = 0; i < N; i++) {
      for (let k = 0; k < 2; k++) {
        const j = i * 2 + k;
        const v = (p[j] - a[j]) * 0.982;
        a[j] = p[j];
        p[j] += v + (k ? 0.00062 : 0);
      }
      giro[i] += vgiro[i];
      vgiro[i] *= 0.965;
    }
    for (let i = 1; i < N - 1; i++) if (i !== SEM && i !== SEM + 1) vgiro[i] += (giro[i - 1] + giro[i + 1] - 2 * giro[i]) * 0.3;
    for (let v = 0; v < 14; v++) {
      // rigidez: a fita dobra em curva larga, não vira bolinha
      for (let i = 0; i < N - 6; i++) {
        if (i <= SEM && i + 6 > SEM) continue;
        const j = i * 2, m = j + 12, dx = p[m] - p[j], dy = p[m + 1] - p[j + 1], d = Math.hypot(dx, dy) || 1e-6, min = this.passo * 5.2;
        if (d < min) { const f = ((d - min) / d) * 0.25; p[j] += dx * f; p[j + 1] += dy * f; p[m] -= dx * f; p[m + 1] -= dy * f; }
      }
      for (let i = 0; i < N - 1; i++) {
        if (i === SEM) continue;
        const j = i * 2, dx = p[j + 2] - p[j], dy = p[j + 3] - p[j + 1];
        const d = Math.hypot(dx, dy) || 1e-6, f = ((d - this.passo) / d) * 0.5;
        p[j] += dx * f; p[j + 1] += dy * f; p[j + 2] -= dx * f; p[j + 3] -= dy * f;
      }
    }
  }

  /** avanco 0..1: quanto da fita já atravessou. tensao 0..1: treme e afina antes de arrebentar. */
  atualizar(dt: number, avanco: number, tensao: number) {
    this.t += dt;
    if (this.rompida) {
      this.resto = Math.min(this.resto + dt, 0.05);
      while (this.resto >= 1 / 120) { this.simular(); this.resto -= 1 / 120; }
    }
    const { p, dados } = this;
    const fim = this.rompida ? N : Math.max(0, Math.round(avanco * N));
    let k = 0;
    const grava = (x: number, y: number, u: number, v: number, g: number, s: number) => {
      dados[k++] = x; dados[k++] = y; dados[k++] = u; dados[k++] = v; dados[k++] = g; dados[k++] = s;
    };
    for (let i = 0; i < fim; i++) {
      const i0 = i === 0 || i === SEM + 1 ? i : i - 1, i1 = i === N - 1 || (this.rompida && i === SEM) ? i : i + 1;
      let tx = p[i1 * 2] - p[i0 * 2], ty = p[i1 * 2 + 1] - p[i0 * 2 + 1];
      const d = Math.hypot(tx, ty) || 1; tx /= d; ty /= d;
      const longe = Math.abs(i - SEM) / N;
      const onda = this.rompida ? 0 : Math.sin(i * 0.23 - this.t * 38) * 0.012 * (1 - avanco) + Math.sin(i * 0.5 + this.t * 95) * 0.0035 * tensao;
      const g = this.rompida ? this.giro[i] : Math.sin(i * 0.13 - this.t * 9) * 0.28 * (1.15 - avanco) + Math.sin(i * 0.17 + 1) * 0.2 + Math.sin(i * 0.47) * 0.09;
      const estica = 1 - (this.rompida ? 0 : tensao * 0.4 * Math.exp(-longe * 26));
      const meia = (this.largura / 2) * Math.cos(g) * estica;
      const x = p[i * 2] - ty * onda, y = p[i * 2 + 1] + tx * onda;
      const u = (i * this.passo) / (this.largura * 16);
      // quando rompe, a emenda vira duas pontas: triângulo degenerado separa as metades
      if (this.rompida && i === SEM + 1) { for (let r = 0; r < 6; r++) dados[k + r] = dados[k - 6 + r]; k += 6; grava(x + ty * meia, y - tx * meia, u, 0, g, (i - SEM - 0.5) / 6); }
      const s = this.rompida ? Math.abs(i - SEM - 0.5) / 6 : 9;
      grava(x + ty * meia, y - tx * meia, u, 0, g, s);
      grava(x - ty * meia, y + tx * meia, u, 1, g, s);
    }
    this.n = k / 6;
  }

  get caiu() { return this.rompida && this.t > 1.9; }
}
