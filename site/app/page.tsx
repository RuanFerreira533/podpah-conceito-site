import { Hero } from "@/components/hero/Hero";
import { Convidados } from "@/components/pagina/Convidados";
import { Dupla } from "@/components/pagina/Dupla";
import { Menu } from "@/components/pagina/Menu";
import { TV } from "@/components/pagina/TV";

export default function Pagina() {
  return (
    <main>
      <Menu />
      <div id="estudio" className="mergulho">
        <div className="preso">
          <Hero />
          <TV />
        </div>
        <span id="canais" />
      </div>
      <Convidados />
      <Dupla />
    </main>
  );
}
