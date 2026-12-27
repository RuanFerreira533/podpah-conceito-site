import { Hero } from "@/components/hero/Hero";
import { Dupla } from "@/components/pagina/Dupla";
import { Menu } from "@/components/pagina/Menu";
import { Redes } from "@/components/pagina/Redes";
import { TV } from "@/components/pagina/TV";
import { episodios } from "@/lib/episodios";

// confere episódios novos no YouTube a cada hora
export const revalidate = 3600;

export default async function Pagina() {
  const eps = await episodios();
  return (
    <main>
      <Menu episodios={eps} />
      <div id="estudio" className="mergulho">
        <div className="preso">
          <Hero novo={eps[0][0]} />
          <TV episodios={eps} />
        </div>
        <span id="canais" />
      </div>
      <Dupla />
      <Redes />
    </main>
  );
}
