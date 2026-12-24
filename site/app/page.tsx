import { Hero } from "@/components/hero/Hero";
import { Canais } from "@/components/pagina/Canais";
import { Convidados } from "@/components/pagina/Convidados";
import { Dupla } from "@/components/pagina/Dupla";
import { Menu } from "@/components/pagina/Menu";

export default function Pagina() {
  return (
    <main>
      <Menu />
      <div id="estudio" className="mergulho">
        <div className="preso">
          <Hero />
          <Canais />
        </div>
        <span id="canais" />
      </div>
      <Dupla />
      <Convidados />
    </main>
  );
}
