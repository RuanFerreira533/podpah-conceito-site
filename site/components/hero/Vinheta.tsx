import type { Ref } from "react";
import gsap from "gsap";

// Refaz a tela "Começaremos em breve" que abre os episódios do Podpah. Fotos: assets/vinheta/gera.py
// Só a dupla aparece; os programas entram na tarja.
const PASSOS = [["igao", "Igão"], ["mitico", "Mítico"], ["igao2", "Quebrada F.C."], ["mitico2", "Podpah Visita"], ["igao3", "Rango Brabo"], ["mitico3", "Podpaquera"], ["dupla", "Igão e Mítico"]] as const;
const PROGRAMAS = [2, 3, 4, 5], LETRAS = "ABCDEFGHJKLMNPQRSTUVXZ$%&#0123456789";
const espera = (ms: number) => new Promise<void>((ok) => { setTimeout(ok, ms); });

export function Vinheta({ ref }: { ref: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} aria-hidden="true" className="entrada">
      <div className="v-fundo"><i className="v-poeira" /></div>
      <i className="v-zebra" /><i className="v-barras" />
      <div className="v-palco">
        <div className="v-quadro">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {PASSOS.map(([f], i) => <img key={f} src={`/vinheta/${f}.webp`} alt="" fetchPriority={i ? "auto" : "high"} className={i ? "" : "vez"} />)}
        </div>
        <span className="v-selo"><svg viewBox="0 0 100 100"><path d="M50 20a13 13 0 0 1 13 13v17a13 13 0 0 1-26 0V33a13 13 0 0 1 13-13Z" /><path d="M28 48a22 22 0 0 0 44 0M50 70v12M36 83h28M38 34h24M38 42h24M38 50h24" fill="none" stroke="currentColor" strokeWidth="5" /></svg></span>
        <div className="v-texto"><b>Começaremos</b><b className="v-vazado">em breve</b><b className="v-tarja"><span>{PASSOS[0][1]}</span></b><em className="v-oval">Podpah</em></div>
      </div>
      <i className="v-moldura" /><i className="v-queima" />
    </div>
  );
}

/** Igão, Mítico, os programas até a sala chegar, e fecha com os dois juntos. `vale` diz se a abertura ainda é esta. */
export async function passar(raiz: HTMLElement, sala: Promise<unknown>, vale: () => boolean) {
  const fotos = [...raiz.querySelectorAll<HTMLImageElement>(".v-quadro img")], nome = raiz.querySelector<HTMLElement>(".v-tarja span")!;
  gsap.set(raiz.querySelectorAll(".v-fundo, .v-quadro, .v-moldura, .v-selo, .v-texto > *, .v-zebra, .v-barras, .v-queima"), { clearProps: "all" });
  let chegou = false; sala.then(() => { chegou = true; });
  const mostrar = async (i: number, ms: number) => {
    // internet lenta: espera a foto em vez de mostrar a moldura vazia; se ela falhar, passa para a próxima
    await Promise.race([fotos[i].decode().catch(() => {}), espera(2500)]);
    if (!vale() || !fotos[i].naturalWidth) return espera(60);
    fotos.forEach((f, k) => f.classList.toggle("vez", k === i));
    const certo = PASSOS[i][1].toUpperCase();
    for (let n = 0; n <= 5 && vale(); n++) { nome.textContent = [...certo].map((c, k) => (c === " " || k < (n / 5) * certo.length ? c : LETRAS[Math.floor(Math.random() * LETRAS.length)])).join(""); await espera(ms / 9); }
    await espera((ms / 9) * 3);
  };
  await mostrar(0, 560); await mostrar(1, 560);
  for (let i = 0; vale() && (i < PROGRAMAS.length || !chegou); i++) await mostrar(PROGRAMAS[i % PROGRAMAS.length], 380);
  await mostrar(6, 800);
}

/** Clarão de filme, os letreiros saem e a moldura cresce até virar o site. */
export function abrirMoldura(raiz: HTMLElement, tl: gsap.core.Timeline) {
  const um = (s: string) => raiz.querySelector<HTMLElement>(s)!, quadro = um(".v-quadro"), moldura = um(".v-moldura"), fundo = um(".v-fundo");
  const R = raiz.getBoundingClientRect(), q = quadro.getBoundingClientRect(), furo = { x0: q.left - R.left, y0: q.top - R.top, x1: q.right - R.left, y1: q.bottom - R.top };
  const furar = () => {
    const { x0, y0, x1, y1 } = furo;
    fundo.style.clipPath = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${x0}px ${y0}px, ${x1}px ${y0}px, ${x1}px ${y1}px, ${x0}px ${y1}px, ${x0}px ${y0}px)`;
    moldura.style.cssText = `visibility:visible;left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px`;
  };
  tl.fromTo(um(".v-queima"), { xPercent: -100, visibility: "visible" }, { xPercent: 0, duration: 0.2, ease: "power1.in" }, 0)
    .to(um(".v-queima"), { xPercent: 100, duration: 0.34, ease: "power1.out" }, 0.22)
    .add(() => { quadro.style.visibility = "hidden"; quadro.querySelector(".vez")?.classList.remove("vez"); furar(); }, 0.21)
    .to(raiz.querySelectorAll(".v-texto > *"), { x: () => R.width * 1.2, duration: 0.55, stagger: 0.05, ease: "power3.in" }, 0.3)
    .to(um(".v-selo"), { scale: 0, duration: 0.25, ease: "back.in(2)" }, 0.45)
    .to(raiz.querySelectorAll(".v-zebra, .v-barras"), { opacity: 0, duration: 0.2 }, 0.6)
    .to(furo, { x0: -4, y0: -4, x1: R.width + 4, y1: R.height + 4, duration: 0.95, ease: "expo.inOut", onUpdate: furar }, 0.6);
}
