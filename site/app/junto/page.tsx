import { Junto } from "@/components/pagina/Junto";
import Pagina from "../page";

export const revalidate = 3600;

/** O mesmo site com PC e celular ligados: o PC comanda, o celular acompanha. Para gravar vídeo. */
export default function PaginaJunto() {
  return <><Pagina /><Junto /></>;
}
