import { Convidados } from "@/components/muro/Convidados";
import { Episodios } from "@/components/muro/Episodios";
import { Menu } from "@/components/muro/Menu";
import { Muro } from "@/components/muro/Muro";
import { Porta } from "@/components/muro/Porta";
import { Programas } from "@/components/muro/Programas";
import { EPISODIOS, video } from "@/lib/dados";

export default function Pagina() {
  return (
    <main>
      <Menu className="bottom-3 md:bottom-6" />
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
