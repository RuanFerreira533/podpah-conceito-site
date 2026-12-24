import { Hero } from "@/components/hero/Hero";
import { Convidados } from "@/components/pagina/Convidados";
import { Dupla } from "@/components/pagina/Dupla";
import { Menu } from "@/components/pagina/Menu";
import { Programas } from "@/components/pagina/Programas";

export default function Pagina() {
  return (
    <main>
      <Menu />
      <Hero />
      <Dupla />
      <Convidados />
      <Programas />
    </main>
  );
}
