import { abertura, type Camera, type Cena } from "./geometria";

const V = `#version 300 es
in vec2 p; out vec2 s; void main(){ s=vec2(p.x,-p.y); gl_Position=vec4(p,0.,1.); }`;

const F = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 s; out vec4 o;
uniform sampler2D aLamp,aProp,aNeon,aPrat,aFill,aGeo,aAlb,bLamp,bProp,bNeon,bPrat,bFill,bGeo,bAlb,bAlfa;
uniform vec2 tanV,tanC,limA,limB; uniform vec3 cam; uniform vec4 escA,escB;
uniform vec3 wL; uniform vec4 wO; uniform vec4 lant; uniform float t,expo; uniform vec4 tv; uniform vec2 desvio;
float prof(sampler2D g,vec2 uv,vec2 l){ return 1./(texture(g,uv).b*(1./l.x-1./l.y)+1./l.y); }
vec2 achar(sampler2D g,vec2 l,vec2 d,out float z){
  vec2 uv=.5+d/tanC*.5; z=prof(g,uv,l);
  for(int i=0;i<5;i++){ vec2 n=(cam.xy+d*(z-cam.z))/z; uv=.5+n/tanC*.5; z=mix(z,prof(g,uv,l),.8); }
  return uv; }
vec3 lin(sampler2D x,vec2 uv,float e){ return pow(texture(x,uv).rgb,vec3(2.2))*e; }
vec3 lampada(vec3 c,vec3 pr){ // filamento frio é mais vermelho
  vec3 q=pr*wL; vec3 r=vec3(0.); for(int i=0;i<3;i++) r+=q[i]*mix(vec3(1.,.5,.2),vec3(1.),smoothstep(0.,1.,wL[i])); return c*r; }
vec3 lanterna(sampler2D g,sampler2D al,vec2 uv,float z){
  vec3 P=vec3((uv-.5)*2.*tanC*z,z),O=vec3(.18,-.1,-.25)+vec3(cam.xy,cam.z),A=vec3(lant.xy*6.,6.);
  vec3 L=P-O; float d=length(L); L/=d; float c=dot(L,normalize(A-O));
  float feixe=smoothstep(.962,.9935,c)*.8+smoothstep(.985,.9985,c)*.7+smoothstep(.8,1.,c)*.07;
  vec3 n=texture(g,uv).rgb*2.-1.; n=normalize(vec3(n.r,-n.g,-sqrt(max(.02,1.-dot(n.rg,n.rg)))));
  float dif=max(0.,dot(n,-L)),esp=pow(max(0.,dot(reflect(L,n),vec3(0.,0.,-1.))),26.);
  vec3 a=pow(texture(al,uv).rgb,vec3(2.2)); return (a*dif*1.5+esp*.05)*vec3(1.,.86,.66)*feixe*lant.w*(3./(1.+d*d*.12)); }
vec3 filme(vec3 c){ return c*(2.51*c+.03)/(c*(2.43*c+.59)+.14); }
float ruido(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 d=s*tanV+desvio; float za,zb;
  vec2 a=achar(aGeo,limA,d,za), b=achar(bGeo,limB,d,zb);
  vec3 f=lampada(lin(aLamp,a,escA.x),texture(aProp,a).rgb)+lin(aNeon,a,escA.y)*wO.x+lin(aPrat,a,escA.z)*wO.y+lin(aFill,a,escA.w)*wO.z+lanterna(aGeo,aAlb,a,za);
  vec3 r=lampada(lin(bLamp,b,escB.x),texture(bProp,b).rgb)+lin(bNeon,b,escB.y)*wO.x+lin(bPrat,b,escB.z)*wO.y+lin(bFill,b,escB.w)*wO.z;
  // TV: sem energia é vidro preto; ligada, um brilho atravessa de tempos em tempos
  vec2 q0=(a-tv.xy)/(tv.zw-tv.xy),e0=smoothstep(vec2(0.),vec2(.006,.01),q0)*smoothstep(vec2(0.),vec2(.006,.01),1.-q0); float naTv=e0.x*e0.y,liga=clamp(wO.x,0.,1.);
  f=mix(f,vec3(.0035,.0038,.005)*(.3+wL.x+wL.y+wL.z),naTv*(1.-liga));
  float faixa=q0.x+q0.y*.3-fract(t/7.)*4.+.4; f+=naTv*liga*vec3(1.,.9,.6)*(exp(-faixa*faixa*90.)*.5+exp(-pow(faixa-.2,2.)*900.)*.3);
  float al=smoothstep(.02,1.,texture(bAlfa,b).r); r+=lanterna(bGeo,bAlb,b,zb)*al;
  vec3 c=(r+f*(1.-al))*expo;
  c*=1.-.42*smoothstep(.55,1.75,length(s*vec2(1.,.92)));
  float m=max(c.r,max(c.g,c.b))+1e-5; vec3 q=c/m;         // curva de filme que segura o amarelo da marca
  c=mix(filme(c),mix(q,vec3(1.),smoothstep(4.,14.,m)*.75)*filme(vec3(m)).r,.88);
  float y=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(y),c,.98);
  c=mix(c,c*c*(3.-2.*c),.45);
  c=pow(clamp(c,0.,1.),vec3(1./2.2)); c+=(ruido(gl_FragCoord.xy+fract(t)*91.)-.5)*.022;
  o=vec4(c,1.); }`;

const NOMES = ["fundo_lamp", "fundo_prop", "fundo_neon", "fundo_prat", "fundo_fill", "fundo_geo", "fundo_alb", "frente_lamp", "frente_prop", "frente_neon", "frente_prat", "frente_fill", "frente_geo", "frente_alb", "frente_alfa"];
const UNI = ["aLamp", "aProp", "aNeon", "aPrat", "aFill", "aGeo", "aAlb", "bLamp", "bProp", "bNeon", "bPrat", "bFill", "bGeo", "bAlb", "bAlfa"];

export type Luzes = { l1: number; l2: number; l3: number; neon: number; prat: number; fill: number; lant: number };

const imagem = async (url: string) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url);
  return createImageBitmap(await r.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
};

/** O que a hero precisa baixar: as camadas da cena. */
export async function baixar(lay: "h" | "v") {
  const [cena, ...camadas] = await Promise.all([
    fetch(`/cena/${lay}/cena.json`).then((r) => r.json() as Promise<Cena>),
    ...NOMES.map((n) => imagem(`/cena/${lay}/${n}.avif`)),
  ]);
  return { cena, camadas };
}

export class Palco {
  luz: Luzes = { l1: 0, l2: 0, l3: 0, neon: 0, prat: 0, fill: 0, lant: 0 };
  cam: Camera = { x: 0, y: 0, z: 0, zoom: 0.92 };
  mira = { x: 0, y: 0 };
  escala = 1;
  cena: Cena;
  private gl: WebGL2RenderingContext;
  private pr: WebGLProgram;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private vq: WebGLVertexArrayObject;

  constructor(private tela: HTMLCanvasElement, d: Awaited<ReturnType<typeof baixar>>) {
    const gl = tela.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("sem WebGL2");
    this.gl = gl;
    this.cena = d.cena;
    const prog = (v: string, f: string) => {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
        const x = gl.createShader(t)!;
        gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x);
        if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) ?? "shader");
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link");
      return p;
    };
    this.pr = prog(V, F);
    for (const n of ["tanV", "tanC", "limA", "limB", "cam", "escA", "escB", "wL", "wO", "lant", "t", "expo", "tv", "desvio"]) this.u[n] = gl.getUniformLocation(this.pr, n);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    const textura = (i: number, im: ImageBitmap) => {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, im);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      im.close();
    };
    gl.useProgram(this.pr);
    d.camadas.forEach((im, i) => { textura(i, im); gl.uniform1i(gl.getUniformLocation(this.pr, UNI[i]), i); });
    this.vq = gl.createVertexArray(); gl.bindVertexArray(this.vq);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const lp = gl.getAttribLocation(this.pr, "p"); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
  }

  get aspecto() { return this.tela.clientWidth / Math.max(1, this.tela.clientHeight); }

  desenhar(t: number) {
    const { gl, u, cena: c, luz: l } = this;
    const dpr = Math.min(devicePixelRatio, 2) * this.escala;
    const f = Math.min(1, 2400 / (this.tela.clientWidth * dpr), 2400 / (this.tela.clientHeight * dpr));
    const w = Math.round(this.tela.clientWidth * dpr * f), h = Math.round(this.tela.clientHeight * dpr * f);
    if (this.tela.width !== w || this.tela.height !== h) { this.tela.width = w; this.tela.height = h; }
    gl.viewport(0, 0, w, h);
    const asp = this.aspecto, tv = abertura(c, asp, this.cam.zoom), e = c.escala;
    gl.useProgram(this.pr); gl.bindVertexArray(this.vq);
    gl.uniform2f(u.tanV, tv[0], tv[1]); gl.uniform2f(u.desvio, ...(this.cam.desvio ?? [0, 0])); gl.uniform2f(u.tanC, c.tan[0], c.tan[1]);
    gl.uniform2f(u.limA, ...c.lim.fundo); gl.uniform2f(u.limB, ...c.lim.frente);
    gl.uniform3f(u.cam, this.cam.x, this.cam.y, this.cam.z);
    gl.uniform4f(u.escA, e.fundo_lamp, e.fundo_neon, e.fundo_prat, e.fundo_fill);
    gl.uniform4f(u.escB, e.frente_lamp, e.frente_neon, e.frente_prat, e.frente_fill);
    gl.uniform3f(u.wL, l.l1, l.l2, l.l3); gl.uniform4f(u.wO, l.neon, l.prat, l.fill, 0);
    gl.uniform4f(u.lant, this.mira.x * tv[0], this.mira.y * tv[1], 0, l.lant);
    gl.uniform1f(u.t, t); gl.uniform1f(u.expo, 1.05);
    gl.uniform4f(u.tv, c.tv[0][0], c.tv[0][1], c.tv[1][0], c.tv[1][1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  destruir() { this.gl.getExtension("WEBGL_lose_context")?.loseContext(); }
}
