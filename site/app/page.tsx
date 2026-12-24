import { Convidados } from "@/components/muro/Convidados";
import { Episodios } from "@/components/muro/Episodios";
import { Muro } from "@/components/muro/Muro";
import { Porta } from "@/components/muro/Porta";
import { Programas } from "@/components/muro/Programas";
import { EPISODIOS, video } from "@/lib/dados";

export default function Pagina() {
  return (
    <main>
      <nav aria-label="Seções" className="fixed inset-x-2 bottom-3 z-40 flex justify-center gap-1.5 md:inset-x-auto md:bottom-7 md:left-1/2 md:-translate-x-1/2 md:gap-2">
        <a className="tira tira-nav -rotate-2 bg-fita text-noite" href="#episodios">Episódios</a>
        <a className="tira tira-nav rotate-1 bg-azul text-papel" href="#convidados">Convidados</a>
        <a className="tira tira-nav -rotate-1 bg-papel text-noite" href="#programas">Programas</a>
      </nav>
      <Muro />
      <Episodios />
      <Convidados />
      <Programas />
      <section id="estudio" className="rasgo-topo relative z-30 -mt-7 flex h-svh min-h-[540px] items-end justify-center overflow-hidden bg-noite" aria-label="Estúdio">
        <picture>
          <source media="(orientation: portrait)" srcSet="/cena/v/foto.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/cena/h/foto.webp" alt="Estúdio do Podpah recriado em 3D" className="foto" loading="lazy" />
        </picture>
        <div className="relative mb-28 flex flex-col items-center gap-3">
          <Porta href="/estudio" className="tira tira-g bg-fita text-noite">Entrar no estúdio</Porta>
          <a className="tira bg-verm text-papel" href={video(EPISODIOS[0].id)} target="_blank" rel="noreferrer">Dar o play</a>
        </div>
        <p className="rodape absolute left-4 top-12 text-xs text-papel md:left-8">Conceito não oficial da CODING, sem vínculo com o Podpah.</p>
      </section>
    </main>
  );
}
