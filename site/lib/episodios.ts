import { CANAIS } from "./dados";
import { buscar, type Episodio } from "./feed";
import salvos from "./episodios.json"; // cópia de 24/12/2026, para quando o YouTube não responder

/** Os 12 últimos de cada canal, na ordem de CANAIS. Os dois primeiros são canais, com programas misturados: o título fica inteiro. */
export const episodios = () => Promise.all(CANAIS.map((c, i) => buscar(c.feed, i > 1).catch((): Episodio[] => (salvos as Episodio[][])[i])));
