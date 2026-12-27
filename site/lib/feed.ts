/** Últimos vídeos de uma playlist, pelo feed público do YouTube (sem chave). Vem do mais novo para o mais antigo. */
export type Episodio = { id: string; titulo: string; n?: string; dia: string };

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export const data = (d: string) => `${+d.slice(8)} de ${MESES[+d.slice(5, 7) - 1]} de ${d.slice(0, 4)}`;

const NOMES = "podpah visita|rango brabo|podpaquera|o brabo da cozinha|bate ou regaça|quebrada f\\.?c\\.?|falha de cobertura|batalha da aldeia|liga x1 podpah|podpah";
const FIM = new RegExp(`\\s*[-–]\\s*(?:${NOMES})\\s*(?:#\\s*(\\d+))?\\s*$`, "i"), COMECO = new RegExp(`^(?:${NOMES})\\s*(?:#\\s*(\\d+)(?!\\d)\\s*[:–-]?|[:–-])\\s*(?=\\S)`, "i");

/** Tira do título o nome do programa, que já está na tela, e separa o número. */
export function limpar(titulo: string) {
  const t = titulo.replace(/\s+/g, " ").trim(), m = t.match(FIM) ?? t.match(COMECO);
  return m ? { titulo: t.replace(m[0], "").trim(), n: m[1] } : { titulo: t };
}

const SINAIS: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", apos: "'" };
export function ler(xml: string, programa: boolean): Episodio[] {
  return [...xml.matchAll(/<entry>[\s\S]*?<yt:videoId>([\w-]{11})<\/yt:videoId>[\s\S]*?<title>([\s\S]*?)<\/title>[\s\S]*?<published>(\d{4}-\d\d-\d\d)/g)].slice(0, 12).map(([, id, cru, dia]) => {
    const titulo = cru.replace(/&(#?\w+);/g, (s, k) => SINAIS[k] ?? s);
    return { id, dia, ...(programa ? limpar(titulo) : { titulo: titulo.trim() }) };
  });
}

export async function buscar(lista: string, programa: boolean) {
  const r = await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=${lista}`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) } as RequestInit);
  const e = r.ok ? ler(await r.text(), programa) : [];
  if (!e.length) throw new Error(`feed ${lista}: ${r.status}`);
  return e;
}
