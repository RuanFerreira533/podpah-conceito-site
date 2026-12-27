"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CANAIS, video } from "@/lib/dados";
import { contar, ouvir } from "@/lib/junto";
import { data, type Episodio } from "@/lib/feed";

/** Quebra o nome em até duas linhas, o mais iguais possível. */
const emDuas = (nome: string) => {
  const p = nome.split(" "), cortes = p.slice(1).map((_, i) => [p.slice(0, i + 1).join(" "), p.slice(i + 1).join(" ")]), maior = (l: string[]) => Math.max(...l.map((x) => x.length));
  return cortes.length ? cortes.reduce((a, b) => (maior(b) < maior(a) ? b : a)) : [nome];
};

/** A tela que passa dentro da TV do estúdio: o canal escolhido muda o destaque, a cor do ambiente e os últimos episódios. A rolagem que entra na TV está em Hero.tsx. */
export function TV({ episodios }: { episodios: Episodio[][] }) {
  const [{ sel, antes, lado }, setCanal] = useState({ sel: 0, antes: 0, lado: 1 });
  const trilho = useRef<HTMLUListElement>(null), eps = useRef<HTMLUListElement>(null), mexeu = useRef(false), dedo = useRef(false), passando = useRef(0), trocou = useRef(0), atual = useRef(0);
  const c = CANAIS[sel], linhas = emDuas(c.titulo ?? c.nome);

  const escolher = (i: number, andar = true) => {
    const de = atual.current, lado = i < de ? -1 : 1;
    i = (i + CANAIS.length) % CANAIS.length;
    if (i !== de) { atual.current = i; trocou.current = performance.now(); setCanal({ sel: i, antes: de, lado }); }
    const t = trilho.current!, li = t.children[i] as HTMLElement;
    if (andar) t.scrollTo({ left: li.offsetLeft - t.clientWidth / 2 + li.clientWidth / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  const andarEps = (d: number) => { mexeu.current = true; eps.current!.scrollBy({ left: d * eps.current!.clientWidth * 0.8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }); };
  // o mouse troca na hora; descendo rápido (a caminho dos episódios) só troca se parar. No máximo 4 trocas por segundo, para a tela não piscar
  const passar = (i: number, descendo: boolean) => {
    clearTimeout(passando.current); if (i === atual.current) return;
    const falta = Math.max(descendo ? 60 : 0, 250 - (performance.now() - trocou.current));
    if (falta > 0) passando.current = window.setTimeout(() => eu(i, false), falta); else eu(i, false);
  };
  const eu = (i: number, andar?: boolean) => { mexeu.current = true; escolher(i, andar); };

  // no link /junto, o canal do PC vale também no celular
  useEffect(() => { contar({ c: sel }); }, [sel]);
  useEffect(() => ouvir((e) => { if (e.c !== undefined && CANAIS[e.c]) eu(e.c); }), []);

  useEffect(() => {
    const t = trilho.current!, preso = t.closest<HTMLElement>(".preso")!, calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const naTela = () => { const r = t.getBoundingClientRect(); return (calmo || preso.dataset.dentro === "tv") && r.top >= 0 && r.top < innerHeight; };
    // setas do teclado funcionam como controle remoto quando a TV está na tela
    const tecla = (e: KeyboardEvent) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d || e.altKey || e.ctrlKey || e.metaKey || document.querySelector("dialog[open]") || !naTela()) return;
      e.preventDefault(); mexeu.current = true;
      const li = document.activeElement?.closest(".tv-eps li");
      if (li) return ((d > 0 ? li.nextElementSibling : li.previousElementSibling)?.firstElementChild as HTMLElement | null)?.focus();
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
      <div className="tv" style={{ "--cor": c.cor, "--tinta": c.tinta, "--texto": c.texto ?? "#f4efe4", "--risco": `url(/tv/riscos/${c.arte}.svg)`, "--lado-de": lado } as CSSProperties}>
        {[CANAIS[antes], c].map((k, i) => <div key={i ? k.arte : "antes"} aria-hidden="true" className={`tv-fundo${k.texto ? " claro" : ""}${i ? " entra" : ""}`} style={{ "--cor": k.cor } as CSSProperties} />)}
        <div key={c.arte} aria-hidden="true" className="tv-riscos" />
        <div className="tv-destaque">
          <div aria-hidden="true" className="tv-cena">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {CANAIS.map((k, i) => <img key={k.arte} src={`/canais/${k.arte}.webp`} alt="" width={1080} height={720} className={i === sel ? "vez" : ""} />)}
          </div>
          <h2 className="sr-only">Canais e programas</h2>
          {!sel && <Coroa />}
          <p key={c.nome} className="tv-nome pincel" style={{ "--c": Math.max(...linhas.map((l) => l.length)), "--n": linhas.length } as CSSProperties}>{linhas.map((l) => <span key={l}>{l} </span>)}</p>
          <p className="tv-info">{c.info}</p>
          <a href={c.link} target="_blank" rel="noreferrer" className="tv-play" onFocus={() => { mexeu.current = true; }}><Play />Assistir agora<span className="sr-only">: {c.nome}</span></a>
        </div>
        <div className="tv-fileira tv-canais">
          <button type="button" aria-label="Canal anterior" onClick={() => eu(sel - 1)}><Seta /></button>
          <ul ref={trilho}>
            {CANAIS.map((k, i) => (
              <li key={k.arte} style={{ "--i": i } as CSSProperties}>
                <a href={k.link} target="_blank" rel="noreferrer" aria-label={`${k.nome}, ${k.info}`} aria-current={i === sel} className="cartao"
                  onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) eu(i); }}
                  onPointerMove={(e) => { if (e.pointerType === "mouse" && (e.movementX || e.movementY)) passar(i, Math.abs(e.movementY) > Math.max(3, Math.abs(e.movementX))); }}
                  onPointerLeave={() => clearTimeout(passando.current)}
                  onClick={(e) => { /* clicar escolhe; quem abre é o Assistir agora, o Enter ou o Ctrl */ if (!e.detail || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); clearTimeout(passando.current); eu(i); }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/tv/${k.arte}.webp`} alt="" width={720} height={500} />
                  <span aria-hidden="true" className="cartao-play"><Play />Assistir</span>
                </a>
              </li>
            ))}
          </ul>
          <button type="button" aria-label="Próximo canal" onClick={() => eu(sel + 1)}><Seta /></button>
        </div>
        <div className="tv-eps" onPointerMove={(e) => { if (e.movementX || e.movementY) mexeu.current = true; }} onFocus={() => { mexeu.current = true; }}>
          <div className="eps-topo"><h3 className="pincel">Últimos episódios</h3><a href={c.link} target="_blank" rel="noreferrer">Ver todos<span className="sr-only"> de {c.nome}</span></a></div>
          <div className="tv-fileira">
            <button type="button" aria-label="Episódios anteriores" onClick={() => andarEps(-1)}><Seta /></button>
            <ul key={c.arte} ref={eps} aria-label={`Últimos episódios de ${c.nome}`}>
              {episodios[sel].map((e, i) => (
                <li key={e.id} style={{ "--i": Math.min(i, 6) } as CSSProperties}>
                  <a href={video(e.id)} target="_blank" rel="noreferrer" className="ep">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <span className="capa"><img src={`https://i.ytimg.com/vi/${e.id}/sddefault.jpg`} alt="" width={640} height={480} loading="lazy" referrerPolicy="no-referrer" /></span>
                    <span className="ep-nome">{e.titulo}</span><time dateTime={e.dia}>{e.n && <b>#{e.n} </b>}{data(e.dia)}</time>
                  </a>
                </li>
              ))}
            </ul>
            <button type="button" aria-label="Mais episódios" onClick={() => andarEps(1)}><Seta /></button>
          </div>
        </div>
      </div>
    </section>
  );
}

const Play = () => <svg aria-hidden="true" viewBox="0 0 24 24" className="play"><circle cx="12" cy="12" r="12" /><path d="M9.5 7v10l8-5Z" /></svg>;
const Seta = () => <svg aria-hidden="true" viewBox="0 0 24 40"><path d="M4 4 20 20 4 36" /></svg>;
const Coroa = () => <svg aria-hidden="true" viewBox="0 0 60 44" className="coroa"><path d="M6 38 3 9l14 14L27 3l10 19L56 6l-6 31ZM5 42l46-2" /></svg>;
