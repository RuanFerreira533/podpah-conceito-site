"use client";

import { useEffect, useState } from "react";
import type { DataConnection, Peer } from "peerjs";
import { paraParte, paraY, type Estado } from "@/lib/junto";

// uma sala só, com nome fixo; /junto?outra abre uma sala separada
const sala = () => "podpah-conceito-coding-junto" + location.search.replace(/\W/g, "");
type Recado = Required<Estado> & { r: number; b: number };

const marcos = () => {
  const cova = document.querySelector<HTMLElement>(".mergulho")!, preso = cova.querySelector<HTMLElement>(".preso")!, dupla = document.getElementById("dupla")!;
  return [0, cova.offsetHeight - preso.offsetHeight, dupla.offsetTop - (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0), document.documentElement.scrollHeight - innerHeight];
};

/** Liga as duas telas direto uma na outra (WebRTC). O serviço gratuito do PeerJS só apresenta uma à outra; não passa nada pessoal. Mouse comanda, tela de toque acompanha. */
export function Junto() {
  const [recado, setRecado] = useState("Ligando as telas");

  useEffect(() => {
    const comanda = matchMedia("(pointer: fine)").matches;
    let vivo = true, peer: Peer | null = null, quadro = 0, volta = 0, some = 0, ligado = false;
    const falar = (t: string, dura = 0) => { clearTimeout(some); setRecado(t); if (dura) some = window.setTimeout(() => setRecado(""), dura); };
    const situacao = (sim: boolean) => { if (sim === ligado) return; ligado = sim; if (sim) falar("Telas ligadas", 1600); else falar(comanda ? "Abra este mesmo link no celular" : "Procurando o PC"); };
    const refazer = (ms: number) => { clearTimeout(volta); volta = window.setTimeout(() => { if (vivo) { peer?.destroy(); ligar(); } }, ms); };

    // PC: manda onde está a cada quadro que mudar e, parado, uma vez por segundo
    const telas = new Set<DataConnection>(), estado: Recado = { r: 0, c: 0, d: -1, s: -1, a: 0, q: null, b: 0 };
    const meu = (e: Event) => { Object.assign(estado, (e as CustomEvent<Estado>).detail); };
    let ultimo = "", mandou = 0;
    const mandar = (t: number) => {
      quadro = requestAnimationFrame(mandar);
      estado.r = +paraParte(scrollY, marcos()).toFixed(4);
      const busca = document.querySelector(".busca[open]"); estado.b = busca ? +(busca.scrollTop / Math.max(1, busca.scrollHeight - busca.clientHeight)).toFixed(4) : 0;
      const agora = JSON.stringify(estado);
      if (agora === ultimo && t - mandou < 1000) return;
      ultimo = agora; mandou = t; telas.forEach((s) => { if (s.open) s.send({ ...estado }); });
    };

    // celular: segue o ponto recebido, amaciando entre um recado e outro
    let alvo = -1, antes = 0, ouviu = 0, y = 0, yb = 0, ultimoDele: Recado | null = null, conexao: DataConnection | null = null;
    const seguir = (t: number) => {
      quadro = requestAnimationFrame(seguir);
      const dt = Math.min(0.05, (t - antes) / 1000); antes = t;
      if (ligado && t - ouviu > 4000) { situacao(false); refazer(0); }
      if (alvo < 0) return;
      const busca = document.querySelector(".busca[open]");
      if (busca) { yb += (ultimoDele!.b * (busca.scrollHeight - busca.clientHeight) - yb) * (1 - Math.exp(-dt * 18)); busca.scrollTop = yb; } else yb = 0;
      const fim = paraY(alvo, marcos()); if (Math.abs(y - scrollY) > 2) y = scrollY;
      y += (fim - y) * (1 - Math.exp(-dt * 18)); if (Math.abs(fim - y) < 0.5) y = fim;
      if (Math.abs(y - scrollY) >= 0.5) scrollTo({ top: y, behavior: "instant" });
    };
    const chegou = (d: unknown) => {
      const e = d as Recado;
      if (![e?.r, e?.c, e?.d, e?.s, e?.a, e?.b].every(Number.isFinite) || (e.q !== null && typeof e.q !== "string")) return;
      alvo = e.r; ouviu = performance.now();
      const muda: Estado = {};
      if (e.c !== ultimoDele?.c) muda.c = e.c;
      if (e.d !== ultimoDele?.d) muda.d = e.d;
      if (e.s !== ultimoDele?.s) muda.s = e.s;
      if (e.q !== ultimoDele?.q) muda.q = e.q;
      if (ultimoDele && e.a !== ultimoDele.a) muda.a = e.a;
      ultimoDele = e; situacao(true);
      if (Object.keys(muda).length) dispatchEvent(new CustomEvent<Estado>("dele", { detail: muda }));
    };

    const ligar = async () => {
      const { Peer } = await import("peerjs");
      if (!vivo) return;
      const p = (peer = comanda ? new Peer(sala()) : new Peer());
      p.on("open", () => {
        if (comanda) return falar("Abra este mesmo link no celular");
        falar("Procurando o PC");
        conexao = p.connect(sala(), { serialization: "json" });
        conexao.on("data", chegou);
        conexao.on("close", () => { situacao(false); refazer(1000); });
        refazer(9000); conexao.on("open", () => clearTimeout(volta));
      });
      p.on("connection", (s) => { s.on("open", () => { telas.add(s); ultimo = ""; situacao(true); }); const saiu = () => { telas.delete(s); situacao(telas.size > 0); }; s.on("close", saiu); s.on("error", saiu); });
      p.on("disconnected", () => { setTimeout(() => { if (vivo && p === peer && !p.destroyed && p.disconnected) p.reconnect(); }, 2000); });
      // sala ocupada (a aba acabou de recarregar), PC ainda fechado ou internet caiu: tenta de novo
      p.on("error", (e) => { if (!vivo || p !== peer) return; if (e.type === "unavailable-id") falar("Outra aba do PC já está comandando"); if (!comanda || !telas.size) refazer(2000); });
    };

    // o celular não pode apagar a tela no meio da gravação; alguns só deixam depois de um toque
    const acordado = () => { if (document.visibilityState === "visible") navigator.wakeLock?.request("screen").catch(() => {}); };
    if (comanda) addEventListener("meu", meu); else { acordado(); addEventListener("pointerdown", acordado); document.addEventListener("visibilitychange", acordado); }
    quadro = requestAnimationFrame(comanda ? mandar : seguir);
    ligar();
    return () => { vivo = false; cancelAnimationFrame(quadro); clearTimeout(volta); clearTimeout(some); removeEventListener("meu", meu); removeEventListener("pointerdown", acordado); document.removeEventListener("visibilitychange", acordado); peer?.destroy(); };
  }, []);

  return <p role="status" className="junto">{recado}</p>;
}
