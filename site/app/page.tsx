import { Convidados } from "@/components/pagina/Convidados";
import { Letras } from "@/components/pagina/Letras";
import { Menu } from "@/components/pagina/Menu";
import { Porta } from "@/components/pagina/Porta";
import { Programas } from "@/components/pagina/Programas";
import { ULTIMO, video } from "@/lib/dados";

export default function Pagina() {
  return (
    <main>
      <Menu />
      <Letras />
      <Convidados />
      <Programas />
      <section id="estudio" className="relative flex h-svh min-h-[540px] items-end justify-center overflow-hidden bg-noite" aria-label="Estúdio">
        <picture>
          <source media="(orientation: portrait)" srcSet="/cena/v/foto.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/cena/h/foto.webp" alt="Estúdio do Podpah recriado em 3D" className="foto" loading="lazy" />
        </picture>
        <div className="relative mb-28 flex flex-col items-center gap-3">
          <Porta href="/estudio" className="botao botao-g">Entrar no estúdio</Porta>
          <a className="botao bg-papel!" href={video(ULTIMO.id)} target="_blank" rel="noreferrer">Dar o play</a>
        </div>
        <p className="rodape absolute left-4 top-4 text-xs text-papel md:left-8">Conceito não oficial da CODING, sem vínculo com o Podpah.</p>
      </section>
    </main>
  );
}
