"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CANAIS, CANAL, video } from "@/lib/dados";
import { procurar, type Achado } from "@/lib/busca";
import { contar, ouvir } from "@/lib/junto";
import { data, limpar, type Episodio } from "@/lib/feed";

const PROGRAMAS = CANAIS.slice(2);
const MAX = 24;
/** Botão direito na busca digita este nome: demonstração para gravar vídeo. Tem muitos vídeos, para ter o que rolar. */
const DEMO = "Defante";

/** O botão do menu e a tela de busca. A lista completa (public/busca.json, feita por assets/busca/gera.py) só baixa quando a busca abre. */
export function Busca({ episodios }: { episodios: Episodio[][] }) {
  const tela = useRef<HTMLDialogElement>(null), campo = useRef<HTMLInputElement>(null);
  const [todos, setTodos] = useState<Achado[] | null>(null), [falhou, setFalhou] = useState(false), [pedido, setPedido] = useState(""), [aberta, setAberta] = useState(false);
  const digitando = useRef(0);
  const recentes = PROGRAMAS.flatMap((c, i) => episodios[i + 2].map((e) => ({ ...e, programa: c.nome })));

  const carregar = async () => {
    if (todos) return;
    setFalhou(false);
    try {
      const r = await fetch("/busca.json");
      if (!r.ok) throw new Error(`busca ${r.status}`);
      const lista: Record<string, [string, string][]> = await r.json(), ja = new Set(recentes.map((e) => e.id));
      // os recentes vêm do site, que confere o YouTube a cada hora; o resto, da lista guardada. O podcast na frente
      const guardados = Object.entries(lista).flatMap(([programa, es]) => es.filter(([id]) => !ja.has(id)).map(([id, t]) => ({ id, dia: "", programa, ...limpar(t) })));
      setTodos([...recentes, ...guardados].sort((a, b) => +(b.programa === "Podpah Podcast") - +(a.programa === "Podpah Podcast")));
    } catch { setFalhou(true); }
  };
  const abrir = () => { tela.current!.showModal(); setAberta(true); campo.current!.select(); return carregar(); };
  const escrever = (t: string) => { clearInterval(digitando.current); setPedido(t); };
  const demonstrar = (e: React.MouseEvent) => {
    if (!matchMedia("(pointer: fine)").matches) return; // no dedo, segurar o campo continua servindo para colar
    e.preventDefault(); escrever(""); abrir(); tela.current!.scrollTop = 0;
    let n = 0;
    digitando.current = window.setInterval(() => { setPedido(DEMO.slice(0, ++n)); if (n === DEMO.length) clearInterval(digitando.current); }, 130);
  };

  // no link /junto, a busca do PC abre e escreve também no celular
  useEffect(() => { contar({ q: aberta ? pedido : null }); }, [aberta, pedido]);
  const vindo = useRef<(q: string | null) => void>(() => {});
  useEffect(() => { vindo.current = (q) => { if (q === null) return tela.current!.close(); if (!tela.current!.open) { abrir(); campo.current!.blur(); } setPedido(q); }; });
  useEffect(() => ouvir((e) => { if (e.q !== undefined) vindo.current(e.q); }), []);

  const vazio = !pedido.trim(), achados = vazio ? recentes.filter((e) => e.programa === "Podpah Podcast").slice(0, 8) : procurar(todos ?? recentes, pedido);
  const recado = vazio ? "Quem passou por lá agora" : !todos && !falhou ? "Procurando" : !achados.length ? "Não achei ninguém com esse nome" : `${achados.length} ${achados.length === 1 ? "vídeo" : "vídeos"}`;

  return (
    <>
      <button type="button" onClick={abrir} onContextMenu={demonstrar} aria-haspopup="dialog"><Lupa /><span className="menu-buscar">Buscar</span></button>
      <dialog ref={tela} aria-label="Buscar episódio" className="busca" onClose={() => { clearInterval(digitando.current); setAberta(false); }} onClick={(e) => { if (!(e.target as Element).closest("a, form, button")) tela.current!.close(); }}>
        <form role="search" onSubmit={(e) => { e.preventDefault(); campo.current!.blur(); }} className="busca-topo">
          <label htmlFor="quem" className="busca-titulo">Quem você quer ver?</label>
          <div className="busca-campo" onContextMenu={demonstrar}><Lupa /><input ref={campo} id="quem" type="text" enterKeyHint="search" autoComplete="off" spellCheck={false} placeholder="Nome do convidado" value={pedido} onChange={(e) => escrever(e.target.value)} /></div>
          <button type="button" aria-label="Fechar busca" className="busca-fecha" onClick={() => tela.current!.close()}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 4 20 20M20 4 4 20" /></svg></button>
        </form>
        <p role="status" className="busca-recado">{recado}</p>
        {falhou && !vazio && <p className="busca-aviso">A lista completa não carregou, estes são só os mais novos. <button type="button" onClick={carregar}>Tentar de novo</button></p>}
        <ul className="busca-lista">
          {achados.slice(0, MAX).map((e, i) => (
            <li key={e.id} style={{ "--i": Math.min(i, 8) } as CSSProperties}>
              <a href={video(e.id)} target="_blank" rel="noreferrer" className="ep">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <span className="capa"><img src={`https://i.ytimg.com/vi/${e.id}/mqdefault.jpg`} alt="" width={320} height={180} loading="lazy" referrerPolicy="no-referrer" /></span>
                <span className="ep-nome">{e.titulo}</span><span className="busca-onde">{e.programa.replace("Podpah Podcast", "Podpah")}{e.n && ` #${e.n}`}{e.dia && `, ${data(e.dia)}`}</span>
              </a>
            </li>
          ))}
        </ul>
        {!vazio && (todos || falhou) && (!achados.length || achados.length > MAX) && <a href={`${CANAL}/search?query=${encodeURIComponent(pedido.trim())}`} target="_blank" rel="noreferrer" className="busca-mais">Procurar “{pedido.trim()}” no YouTube</a>}
      </dialog>
    </>
  );
}

const Lupa = () => <svg aria-hidden="true" viewBox="0 0 24 24" className="lupa"><circle cx="10" cy="10" r="7" /><path d="m15 15 7 7" /></svg>;
