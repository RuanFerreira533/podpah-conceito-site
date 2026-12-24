import { contorno, dente, Furos, naLingua, type Lingua } from "./lingua.ts";

type Tela = HTMLCanvasElement;
type Camada = { tela: Tela; furos: Furos };
type Pedaco = { tela: Tela; x: number; y: number; ox: number; oy: number; ang: number; vx: number; vy: number; va: number; giro: number; vg: number; frente: boolean };
export type Pintor = (g: CanvasRenderingContext2D, w: number, h: number) => void;
type Opcoes = { pintar: (i: number) => Pintor; camadas: number; fio: boolean; solta?: number; aoRasgar?: (parte: number, topo: number) => void; calmo: boolean };

const nova = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const risco = (g: CanvasRenderingContext2D, p: [number, number][]) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };

/** Pilha de papéis colados. Puxar rasga o de cima e mostra o de baixo. Só desenha quando algo se mexe. */
export class Papel {
  topo = 0;
  private g: CanvasRenderingContext2D; private w = 0; private h = 0; private esc = 1; private pilha: Camada[] = [];
  private base = nova(1, 1); private fundo = nova(1, 1); private aux = nova(1, 1);
  private puxa: { l: Lingua; px: number; py: number; nivel: number; vx: number; vy: number; volta: boolean; travou: boolean } | null = null;
  private ponta: { l: Lingua; ate: number; alvo: number; nivel: number } | null = null;
  private caem: Pedaco[] = []; private quadro = 0; private antes = 0; private semente = 1; private fim = false; private guia: (() => boolean) | null = null;
  private tela: Tela; private o: Opcoes;

  constructor(tela: Tela, o: Opcoes) { this.tela = tela; this.o = o; this.g = tela.getContext("2d")!; }

  medir() {
    const r = this.tela.getBoundingClientRect(), esc = Math.min(devicePixelRatio || 1, 2, 2300 / Math.max(r.width, r.height));
    this.w = r.width; this.h = r.height; this.esc = esc;
    for (const c of [this.tela, this.base, this.fundo]) { c.width = Math.round(r.width * esc); c.height = Math.round(r.height * esc); }
    this.aux.width = this.aux.height = Math.ceil((Math.max(r.width, r.height) * 1.3 + 260) * esc);
    this.puxa = this.ponta = null; this.caem = []; this.guia = null;
    this.pilha = Array.from({ length: this.o.camadas }, (_, i) => this.camada(this.topo + i));
    this.assentar(); this.acordar();
  }

  private camada(i: number): Camada {
    const c = nova(this.tela.width, this.tela.height), g = c.getContext("2d")!;
    g.scale(this.esc, this.esc); this.o.pintar(i)(g, this.w, this.h);
    return { tela: c, furos: new Furos(this.w, this.h) };
  }

  /** Junta as camadas a partir de `de`, com a sombra de uma sobre a outra. */
  private juntar(em: Tela, de: number) {
    const g = em.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, em.width, em.height);
    for (let i = this.pilha.length - 1; i >= de; i--) {
      if (this.pilha[i].furos.parte && i < this.pilha.length - 1) { g.shadowColor = "#000b"; g.shadowBlur = 20 * this.esc; g.shadowOffsetY = 9 * this.esc; }
      g.drawImage(this.pilha[i].tela, 0, 0); g.shadowColor = "transparent"; g.shadowBlur = g.shadowOffsetY = 0;
    }
  }
  private assentar() { this.juntar(this.base, 0); }

  private nivelEm(x: number, y: number) { let i = 0; while (i < this.pilha.length - 1 && this.pilha[i].furos.tem(x, y)) i++; return i < this.pilha.length - 1 ? i : -1; }
  private get larg() { return Math.min(150, Math.max(64, Math.min(this.w, this.h) * 0.145)); }

  // ---------- gestos ----------
  passar(x: number, y: number, dx: number, dy: number) {
    if (this.puxa || !this.o.fio || this.o.calmo) return;
    const n = this.nivelEm(x, y);
    if (n < 0) { if (this.ponta) this.ponta.alvo = 0; this.acordar(); return; }
    const d = Math.hypot(dx, dy), ang = d > 1.5 ? Math.atan2(dy, dx) : (this.ponta?.l.ang ?? 0.6);
    if (!this.ponta || Math.hypot(x - this.ponta.l.x, y - this.ponta.l.y) > 46) {
      this.ponta = { l: { x, y, ang, larg: this.larg * 0.55, semente: ++this.semente }, ate: 0, alvo: 34, nivel: n };
      this.juntar(this.fundo, n + 1);
    }
    this.acordar();
  }
  sair() { if (this.ponta) this.ponta.alvo = 0; this.acordar(); }

  pegar(x: number, y: number) {
    const nivel = this.nivelEm(x, y); this.guia = null;
    if (nivel < 0) return false;
    if (this.puxa) this.soltar();
    this.ponta = null; this.juntar(this.fundo, nivel + 1);
    this.puxa = { l: { x, y, ang: 0, larg: this.larg, semente: ++this.semente }, px: x, py: y, nivel, vx: 0, vy: 0, volta: false, travou: false };
    return true;
  }
  puxar(x: number, y: number) {
    const p = this.puxa; if (!p || p.volta) return;
    p.vx = p.vx * 0.6 + (x - p.px) * 0.4; p.vy = p.vy * 0.6 + (y - p.py) * 0.4; p.px = x; p.py = y;
    const dx = x - p.l.x, dy = y - p.l.y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    // a direção firma conforme rasga, mas o papel ainda acompanha a mão
    if (d > 3) { let k = a - p.l.ang; k = Math.atan2(Math.sin(k), Math.cos(k)); p.l.ang += p.travou ? k * Math.min(0.3, 30 / d) : k; if (d > 30) p.travou = true; }
    this.acordar();
  }
  private get ate() { const p = this.puxa!; return Math.max(0, ((p.px - p.l.x) * Math.cos(p.l.ang) + (p.py - p.l.y) * Math.sin(p.l.ang)) / 2); }

  soltar() {
    const p = this.puxa; if (!p) return;
    if (this.ate < 24) { p.volta = true; this.acordar(); return; }
    this.arrancar(p.l, this.ate + this.larg * 0.35, p.nivel, p.vx, p.vy); this.puxa = null; this.acordar();
  }
  cancelar() { if (this.puxa) { this.puxa.volta = true; this.acordar(); } }

  /** Rasgo automático: do toque simples, do botão e da abertura. */
  rasgar(x: number, y: number, ang: number, comp: number, seg = 0.55) {
    if (this.o.calmo) { const n = this.nivelEm(x, y); if (n >= 0) { this.arrancar({ x, y, ang, larg: this.larg, semente: ++this.semente }, comp, n, 0, 0); this.acordar(); } return; }
    if (!this.pegar(x, y)) return;
    const t0 = performance.now();
    this.guia = () => {
      const t = Math.min(1, (performance.now() - t0) / (seg * 1000)), e = t * t * (3 - 2 * t), b = Math.sin(t * 5) * 0.09;
      this.puxar(x + Math.cos(ang + b) * comp * 2 * e, y + Math.sin(ang + b) * comp * 2 * e);
      if (t < 1) return true;
      if (this.puxa) { this.puxa.vx = Math.cos(ang) * 14; this.puxa.vy = Math.sin(ang) * 14; }
      this.soltar(); return false;
    };
    this.acordar();
  }

  /** Abre um buraco pronto, sem animação. */
  furar(x: number, y: number, rx: number, ry: number) {
    const s = ++this.semente, pt = (k: number) => Array.from({ length: 110 }, (_, i): [number, number] => {
      const a = (i / 110) * Math.PI * 2, r = 1 + Math.sin(a * 3 + s) * 0.07 + Math.sin(a * 5 + 1) * 0.06 + Math.sin(a * 11 + s) * 0.03 + dente(i, s) * 0.035 + k * (0.65 + 0.5 * dente(i, s + 4));
      return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r];
    });
    for (let i = 0; i < this.pilha.length - 1; i++) {
      const c = this.pilha[i], g = c.tela.getContext("2d")!, m = i ? 0.9 : 1;
      g.save(); g.translate(x, y); g.scale(m, m); g.translate(-x, -y);
      g.globalCompositeOperation = "source-atop"; g.fillStyle = "#f3eee2"; risco(g, pt(0.09)); g.fill();
      g.globalCompositeOperation = "destination-out"; risco(g, pt(0)); g.fill(); g.restore();
      c.furos.marcar((px, py) => ((px - x) / rx) ** 2 + ((py - y) / ry) ** 2 < m);
    }
    this.assentar(); this.acordar();
  }

  private arrancar(l: Lingua, ate: number, nivel: number, vx: number, vy: number) {
    if (!this.o.calmo) {
      const lado = ate + l.larg * 1.6, c = nova(lado * this.esc, l.larg * 3 * this.esc), g = c.getContext("2d")!;
      this.recorte(g, l, ate, true);
      const cs = Math.cos(l.ang), sn = Math.sin(l.ang), v = Math.hypot(vx, vy), k = Math.min(1, 26 / (v || 1));
      // nasce já dobrado para o lado do puxão, onde a mão o deixou
      this.caem.push({ tela: c, ox: ate / 2, oy: l.larg * 1.5, x: l.x + cs * ate * 1.45, y: l.y + sn * ate * 1.45, ang: l.ang, vx: vx * k * 0.8, vy: vy * k * 0.8 - 3, va: (Math.abs(vx) > Math.abs(vy) ? Math.sign(vx) : 1) * 0.012, giro: Math.PI, vg: 0.055, frente: false });
      if (this.caem.length > 5) this.caem.shift();
    }
    for (let i = 0; i <= nivel; i++) {
      const c = this.pilha[i], g = c.tela.getContext("2d")!;
      g.save(); g.translate(l.x, l.y); g.rotate(l.ang);
      g.globalCompositeOperation = "source-atop"; g.fillStyle = "#f3eee2"; risco(g, contorno(l, ate, Math.max(5, l.larg * 0.1), true)); g.fill();
      g.globalCompositeOperation = "destination-out"; risco(g, contorno(l, ate, 0, true)); g.fill(); g.restore();
      c.furos.marcar((x, y) => naLingua(l, ate, x, y));
    }
    this.assentar();
    const parte = this.pilha[0].furos.parte;
    if (this.o.solta && parte > this.o.solta) this.proximo(); else this.o.aoRasgar?.(parte, this.topo);
  }

  /** O que sobrou do papel de cima cai inteiro e o seguinte assume. */
  proximo() {
    const c = this.pilha.shift()!;
    if (!this.o.calmo) this.caem.unshift({ tela: c.tela, ox: this.w / 2, oy: 0, x: this.w / 2, y: 0, ang: 0, vx: 1, vy: 1, va: 0.0035, giro: 0, vg: 0.006, frente: true });
    this.puxa = this.ponta = null; this.guia = null;
    this.pilha.push(this.camada(++this.topo + this.o.camadas - 1));
    this.assentar(); this.o.aoRasgar?.(0, this.topo); this.acordar();
  }

  // ---------- desenho ----------
  /** Desenha em `g` só o papel que está dentro da tira, com a origem na ponta dela. */
  private recorte(g: CanvasRenderingContext2D, l: Lingua, ate: number, fim: boolean) {
    g.save(); g.scale(this.esc, this.esc); g.translate(0, l.larg * 1.5);
    risco(g, contorno(l, ate, 0, fim)); g.clip();
    g.rotate(-l.ang); g.translate(-l.x, -l.y); g.drawImage(this.base, 0, 0, this.w, this.h); g.restore();
  }

  private lingua(l: Lingua, ate: number) {
    if (ate < 1) return;
    const g = this.g, L = l.larg;
    g.save(); g.translate(l.x, l.y); g.rotate(l.ang);
    // o que estava por baixo
    g.save(); risco(g, contorno(l, ate, Math.max(3, L * 0.07))); g.fillStyle = "#f3eee2"; g.fill();
    risco(g, contorno(l, ate)); g.clip(); g.rotate(-l.ang); g.translate(-l.x, -l.y); g.drawImage(this.fundo, 0, 0, this.w, this.h);
    g.translate(l.x, l.y); g.rotate(l.ang);
    const s = g.createLinearGradient(Math.max(0, ate - L * 1.1), 0, ate, 0); s.addColorStop(0, "#0000"); s.addColorStop(1, "#000a"); g.fillStyle = s; g.fillRect(-4, -L * 2, ate + 8, L * 4);
    g.restore();
    // o papel dobrado, visto por trás
    g.save(); risco(g, contorno(l, ate).map(([u, v]): [number, number] => [2 * ate - u, v * 1.03]));
    g.shadowColor = "#000a"; g.shadowBlur = Math.min(34, 8 + ate * 0.2) * this.esc; g.shadowOffsetX = 6 * this.esc; g.shadowOffsetY = 14 * this.esc; g.fillStyle = "#f3eee2"; g.fill(); g.shadowColor = "transparent"; g.clip();
    const d = g.createLinearGradient(ate, 0, 2 * ate, 0), dobra = Math.min(0.5, (L * 0.55) / ate);
    d.addColorStop(0, "#8d8674"); d.addColorStop(dobra * 0.35, "#fffdf6"); d.addColorStop(dobra, "#cfc7b4"); d.addColorStop(Math.min(1, dobra + 0.25), "#eee8da"); d.addColorStop(1, "#fbf7ec");
    g.fillStyle = d; g.fillRect(ate - 1, -L * 2, ate + 2, L * 4);
    if (Papel.textura) { g.globalCompositeOperation = "soft-light"; g.globalAlpha = 0.8; g.drawImage(Papel.textura, 0, 0, 900, 600, ate, -L * 2, L * 6, L * 4); }
    g.restore(); g.restore();
  }

  private pedaco(p: Pedaco) {
    const g = this.g, c = Math.cos(p.giro), costas = !p.frente && c < 0, w = p.tela.width / this.esc, h = p.tela.height / this.esc;
    g.save(); g.translate(p.x, p.y); g.rotate(p.ang); g.scale(p.frente ? 1 : c, 1);
    g.shadowColor = "#0008"; g.shadowBlur = 24 * this.esc; g.shadowOffsetY = 20 * this.esc;
    if (costas) {
      const a = this.aux, x = a.getContext("2d")!; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "copy"; x.drawImage(p.tela, 0, 0);
      x.globalCompositeOperation = "source-in"; const d = x.createLinearGradient(0, 0, p.tela.width, p.tela.height); d.addColorStop(0, "#fffdf6"); d.addColorStop(0.45, "#d5cdbb"); d.addColorStop(0.7, "#f4efe4"); d.addColorStop(1, "#bfb7a4"); x.fillStyle = d; x.fillRect(0, 0, a.width, a.height); x.globalCompositeOperation = "source-over";
      g.drawImage(a, 0, 0, p.tela.width, p.tela.height, -p.ox, -p.oy, w, h);
    } else g.drawImage(p.tela, -p.ox, -p.oy, w, h);
    g.restore();
  }
  static textura: CanvasImageSource | null = null;

  acordar() { if (!this.quadro && !this.fim) { this.antes = performance.now(); this.quadro = requestAnimationFrame(this.laco); } }
  private laco = (ms: number) => {
    this.quadro = 0;
    const k = Math.min(3, Math.max(0.2, (ms - this.antes) / 16.7)); this.antes = ms;
    if (this.guia && !this.guia()) this.guia = null;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.tela.width, this.tela.height); g.drawImage(this.base, 0, 0); g.setTransform(this.esc, 0, 0, this.esc, 0, 0);
    let mexe = !!this.guia;
    if (this.puxa) {
      const p = this.puxa;
      if (p.volta) { p.px += (p.l.x - p.px) * 0.3 * k; p.py += (p.l.y - p.py) * 0.3 * k; if (this.ate < 1) this.puxa = null; mexe = true; }
      if (this.puxa) this.lingua(p.l, this.ate);
    }
    if (this.ponta) {
      const p = this.ponta, d = p.alvo - p.ate; p.ate += d * Math.min(1, 0.22 * k);
      if (Math.abs(d) > 0.4) mexe = true; else if (!p.alvo) this.ponta = null;
      this.lingua(p.l, p.ate);
    }
    this.caem = this.caem.filter((p) => p.y < this.h + Math.max(p.tela.width, p.tela.height) / this.esc);
    for (const p of this.caem) {
      p.vy += (p.frente ? 1.5 : 0.75) * k; p.vx *= 0.985; p.x += p.vx * k; p.y += p.vy * k; p.ang += p.va * k; p.giro += p.vg * k; p.vg *= 1.004;
      this.pedaco(p); mexe = true;
    }
    if (mexe) this.acordar();
  };
  destruir() { this.fim = true; cancelAnimationFrame(this.quadro); }
}
