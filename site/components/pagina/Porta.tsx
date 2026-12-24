"use client";

import { useRouter } from "next/navigation";
import { useEffect, type MouseEvent, type ReactNode } from "react";

/** Link que troca de página: a atual sobe e mostra a outra. Sem suporte do navegador, é um link comum. */
export function Porta({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const rota = useRouter();
  useEffect(() => { rota.prefetch(href); }, [rota, href]);
  const ir = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button || !document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    const raiz = document.documentElement; raiz.dataset.troca = "";
    document.startViewTransition(() => new Promise<void>((ok) => {
      // o navegador congela os quadros aqui dentro: só setTimeout anda
      const t0 = performance.now(), ver = () => { if (location.pathname === href || performance.now() - t0 > 2500) setTimeout(ok, 60); else setTimeout(ver, 30); };
      rota.push(href); ver();
    })).finished.catch(() => {}).finally(() => delete raiz.dataset.troca);
  };
  return <a href={href} onClick={ir} className={className}>{children}</a>;
}
