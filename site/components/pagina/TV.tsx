"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CANAIS } from "@/lib/dados";

/** Quebra o nome em até duas linhas, o mais iguais possível. */
const emDuas = (nome: string) => {
  const p = nome.split(" "), cortes = p.slice(1).map((_, i) => [p.slice(0, i + 1).join(" "), p.slice(i + 1).join(" ")]), maior = (l: string[]) => Math.max(...l.map((x) => x.length));
  return cortes.length ? cortes.reduce((a, b) => (maior(b) < maior(a) ? b : a)) : [nome];
};

/** A tela que passa dentro da TV do estúdio: o destaque mostra o canal escolhido e a fileira anda para o lado. A rolagem que entra na TV está em Hero.tsx. */
export function TV() {
  const [sel, setSel] = useState(0);
  const trilho = useRef<HTMLUListElement>(null), mexeu = useRef(false), dedo = useRef(false), jaEra = useRef(false), atual = useRef(0);
  const c = CANAIS[sel], linhas = emDuas(c.titulo ?? c.nome);

  const escolher = (i: number, andar = true) => {
    i = (i + CANAIS.length) % CANAIS.length; atual.current = i; setSel(i);
    const t = trilho.current!, li = t.children[i] as HTMLElement;
    if (andar) t.scrollTo({ left: li.offsetLeft - t.clientWidth / 2 + li.clientWidth / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  const eu = (i: number, andar?: boolean) => { mexeu.current = true; escolher(i, andar); };

  useEffect(() => {
    const t = trilho.current!, preso = t.closest<HTMLElement>(".preso")!, calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const naTela = () => { const r = t.getBoundingClientRect(); return (calmo || preso.dataset.dentro === "tv") && r.top >= 0 && r.top < innerHeight; };
    // setas do teclado funcionam como controle remoto quando a TV está na tela
    const tecla = (e: KeyboardEvent) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d || e.altKey || e.ctrlKey || e.metaKey || !naTela()) return;
      e.preventDefault(); mexeu.current = true;
      const i = (atual.current + d + CANAIS.length) % CANAIS.length;
      escolher(i); if (t.contains(document.activeElement)) (t.children[i].firstElementChild as HTMLElement).focus({ preventScroll: true });
    };
    // no dedo, vale o cartão que parou no meio da tela
    let fim = 0;
    const rolou = () => { clearTimeout(fim); fim = window.setTimeout(() => {
      if (!dedo.current) return;
      dedo.current = false; const meio = t.scrollLeft + t.clientWidth / 2, f = [...t.children] as HTMLElement[];
      const longe = (e: HTMLElement) => Math.abs(e.offsetLeft + e.clientWidth / 2 - meio);
      escolher(f.indexOf(f.reduce((a, b) => (longe(b) < longe(a) ? b : a))), false);
    }, 110); };
    const tocou = () => { dedo.current = mexeu.current = true; };
    addEventListener("keydown", tecla); t.addEventListener("scroll", rolou, { passive: true }); t.addEventListener("touchmove", tocou, { passive: true });
    // sozinha, a TV passa os canais até alguém mexer
    let tempo = 0;
    const passa = calmo ? 0 : window.setInterval(() => {
      if (mexeu.current) return clearInterval(passa);
      tempo = !document.hidden && preso.style.getPropertyValue("--p") === "1.0000" && naTela() ? tempo + 1 : 0;
      if (tempo === 10) { tempo = 0; escolher(atual.current + 1); }
    }, 500);
    return () => { clearInterval(passa); clearTimeout(fim); removeEventListener("keydown", tecla); t.removeEventListener("scroll", rolou); t.removeEventListener("touchmove", tocou); };
  }, []);

  return (
    <section aria-label="Canais" className="canais">
      <div className="tv">
        <div aria-hidden="true" className="tv-cena">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {CANAIS.map((k, i) => <picture key={k.arte}>{!k.foto && <source media="(max-aspect-ratio: 1/1)" srcSet="/tv/dupla-v.webp" />}<img src={k.foto ? `/canais/${k.foto}.webp` : "/tv/dupla.webp"} alt="" className={i === sel ? "vez" : ""} style={{ objectPosition: `50% ${k.foto ? k.y ?? 22 : 100}%` }} /></picture>)}
        </div>
        <div className="tv-destaque">
          <h2 className="sr-only">Canais e programas</h2>
          {!sel && <Coroa />}
          <p key={c.nome} className="tv-nome pincel" style={{ "--c": Math.max(...linhas.map((l) => l.length)), "--n": linhas.length } as CSSProperties}>{linhas.map((l) => <span key={l}>{l} </span>)}</p>
          <p className="tv-info">{c.info}</p>
          <a href={c.link} target="_blank" rel="noreferrer" className="tv-play" onFocus={() => { mexeu.current = true; }}><Play />Assistir agora<span className="sr-only">: {c.nome}</span></a>
        </div>
        <div className="tv-fileira">
          <button type="button" aria-label="Canal anterior" onClick={() => eu(sel - 1)}><Seta /></button>
          <ul ref={trilho}>
            {CANAIS.map((k, i) => (
              <li key={k.arte} style={{ "--i": i } as CSSProperties}>
                <a href={k.link} target="_blank" rel="noreferrer" aria-label={`${k.nome}, ${k.info}`} aria-current={i === sel} className="cartao"
                  onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) eu(i); }}
                  onPointerDown={() => { jaEra.current = i === sel; }}
                  onPointerMove={(e) => { if (e.pointerType === "mouse" && (e.movementX || e.movementY) && i !== sel) eu(i, false); }}
                  onClick={(e) => { /* no dedo, o primeiro toque escolhe e o segundo abre */ if (!jaEra.current && matchMedia("(hover: none)").matches) { e.preventDefault(); eu(i); } }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/tv/${k.arte}.webp`} alt="" width={720} height={500} />
                  <span aria-hidden="true" className="cartao-play"><Play />Assistir</span>
                </a>
              </li>
            ))}
          </ul>
          <button type="button" aria-label="Próximo canal" onClick={() => eu(sel + 1)}><Seta /></button>
        </div>
      </div>
    </section>
  );
}

const Play = () => <svg aria-hidden="true" viewBox="0 0 24 24" className="play"><circle cx="12" cy="12" r="12" /><path d="M9.5 7v10l8-5Z" /></svg>;
const Seta = () => <svg aria-hidden="true" viewBox="0 0 24 40"><path d="M4 4 20 20 4 36" /></svg>;
const Coroa = () => <svg aria-hidden="true" viewBox="0 0 60 44" className="coroa"><path d="M6 38 3 9l14 14L27 3l10 19L56 6l-6 31ZM5 42l46-2" /></svg>;
