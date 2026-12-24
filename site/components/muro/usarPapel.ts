import { useEffect, type RefObject } from "react";
import type { Papel } from "@/lib/papel";

type Montar = (el: HTMLCanvasElement, calmo: boolean) => Promise<{ p: Papel; pronto?: (primeira: boolean) => void }>;

/** Liga um papel rasgável à tela: carrega perto de aparecer, mede, redimensiona e traduz mouse e dedo em puxão. */
export function usarPapel(tela: RefObject<HTMLCanvasElement | null>, papel: RefObject<Papel | null>, montar: Montar) {
  useEffect(() => {
    const el = tela.current!, calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let vivo = true, largura = 0, altura = 0, espera = 0, ux = 0, uy = 0, x0 = 0, y0 = 0, preso = false, pronto: ((p: boolean) => void) | undefined;
    const pos = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const; };
    const desce = (e: PointerEvent) => { if (e.button) return; const [x, y] = pos(e); preso = papel.current?.pegar(x, y) ?? false; x0 = x; y0 = y; if (preso) el.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { const [x, y] = pos(e); if (preso) papel.current?.puxar(x, y); else if (e.pointerType === "mouse") papel.current?.passar(x, y, x - ux, y - uy); ux = x; uy = y; };
    const sobe = (e: PointerEvent) => {
      if (!preso) return; preso = false; const [x, y] = pos(e);
      // toque sem arrastar também rasga
      if (Math.hypot(x - x0, y - y0) < 9) { papel.current?.cancelar(); papel.current?.rasgar(x, y, x > el.clientWidth / 2 ? 2.45 : 0.7, Math.min(el.clientWidth, el.clientHeight) * 0.28, 0.42); } else papel.current?.soltar();
    };
    const cancela = () => { preso = false; papel.current?.cancelar(); };
    const sai = () => { if (!preso) papel.current?.sair(); };
    el.addEventListener("pointerdown", desce); el.addEventListener("pointermove", move); el.addEventListener("pointerup", sobe); el.addEventListener("pointercancel", cancela); el.addEventListener("pointerleave", sai);

    // a barra do navegador do celular muda só a altura: não vale recolar tudo
    const tamanho = new ResizeObserver(() => { clearTimeout(espera); espera = window.setTimeout(() => { if (!papel.current || (el.clientWidth === largura && Math.abs(el.clientHeight - altura) < 120)) return; medir(false); }, 180); });
    const medir = (primeira: boolean) => { largura = el.clientWidth; altura = el.clientHeight; papel.current!.medir(); pronto?.(primeira); };
    const perto = new IntersectionObserver(([v]) => {
      if (!v.isIntersecting) return; perto.disconnect();
      montar(el, calmo).then((r) => { if (!vivo) return r.p.destruir(); papel.current = r.p; pronto = r.pronto; medir(true); tamanho.observe(el); }).catch((erro) => console.error("Muro não montou", erro));
    }, { rootMargin: "80%" });
    perto.observe(el);
    return () => {
      vivo = false; clearTimeout(espera); perto.disconnect(); tamanho.disconnect(); papel.current?.destruir(); papel.current = null;
      el.removeEventListener("pointerdown", desce); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", sobe); el.removeEventListener("pointercancel", cancela); el.removeEventListener("pointerleave", sai);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
