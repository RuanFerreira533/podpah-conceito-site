// Conferido no canal oficial em 24/12/2026.
export const CANAL = "https://www.youtube.com/@Podpah";
export const video = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/** Os donos da casa. Fotos dos perfis deles (assets/canais/fontes.md); `cx` é onde fica o rosto e `k` iguala o tamanho das cabeças (assets/dupla/corta.py). */
export const DUPLA = [
  { nome: "Igão", n: 807, id: "FA8IU9OJHCo", fotos: [{ arq: "igao-fone", w: 736, h: 597, cx: 0.465, k: 0.934 }, { arq: "igao-branco", w: 794, h: 760, cx: 0.386, k: 1.002 }] },
  { nome: "Mítico", n: 797, id: "d-mnf0xBHu0", fotos: [{ arq: "mitico-premio", w: 913, h: 760, cx: 0.498, k: 0.922 }, { arq: "mitico-riso", w: 738, h: 590, cx: 0.476, k: 1.033 }] },
];
/** Último episódio só com os dois. */
export const ULTIMO = { id: "Nv-X16VbC6s", n: 1118 };

const lista = (id: string) => `https://www.youtube.com/playlist?list=${id}`;
/** Os dois canais do próprio Podpah e os programas, que são listas do canal principal. Canais avulsos com o nome dos programas são de fã. `cor`, `tinta` e `texto` pintam o ambiente da TV; `feed` com UULF é a lista de vídeos do canal, sem Shorts. */
export const CANAIS: { nome: string; titulo?: string; info: string; arte: string; link: string; feed: string; cor: string; tinta: string; texto?: string }[] = [
  { nome: "Podpah TV", titulo: "Podpah", info: "10,4 mi de inscritos", arte: "tv", link: CANAL, feed: "UULFj9R9rOhl81fhnKxBpwJ-yw", cor: "#1d1a22", tinta: "#ffca22" },
  { nome: "Cortes Podpah", info: "3,04 mi de inscritos", arte: "cortes", link: "https://www.youtube.com/@CortesPodpahOFICIAL", feed: "UULFc1RwDwEXEd2SKO3V6h45wA", cor: "#45454d", tinta: "#f4efe4" },
  { nome: "Quebrada F.C.", info: "448 vídeos", arte: "quebrada", link: lista("PLaE_mZALZ0V022Brufr_s9KDRdpV_ge8n"), feed: "PLaE_mZALZ0V022Brufr_s9KDRdpV_ge8n", cor: "#5b21a8", tinta: "#ffca22" },
  { nome: "Rango Brabo", info: "152 vídeos", arte: "rango", link: lista("PLaE_mZALZ0V35Fu896C85Kulz_ZBmmCoK"), feed: "PLaE_mZALZ0V35Fu896C85Kulz_ZBmmCoK", cor: "#a81c0c", tinta: "#ffca22" },
  { nome: "Podpah Podcast", info: "1.137 episódios", arte: "podcast", link: lista("PLaE_mZALZ0V2E0lVJowee_oerd3OMvyJu"), feed: "PLaE_mZALZ0V2E0lVJowee_oerd3OMvyJu", cor: "#ffca22", tinta: "#100e15", texto: "#100e15" },
  { nome: "Podpah Visita", info: "128 vídeos", arte: "visita", link: lista("PLaE_mZALZ0V2Y0MaVP_HgdDJ-g7mLX_V-"), feed: "PLaE_mZALZ0V2Y0MaVP_HgdDJ-g7mLX_V-", cor: "#0b6b3f", tinta: "#f4efe4" },
  { nome: "Batalha da Aldeia", info: "128 vídeos", arte: "aldeia", link: lista("PLaE_mZALZ0V0YaGGaU4c0Z8U5q9POLfHr"), feed: "PLaE_mZALZ0V0YaGGaU4c0Z8U5q9POLfHr", cor: "#e08e00", tinta: "#100e15", texto: "#100e15" },
  { nome: "Podpaquera", info: "45 vídeos", arte: "paquera", link: lista("PLaE_mZALZ0V3Ah2tE7rsmLhz9C0-aDNUd"), feed: "PLaE_mZALZ0V3Ah2tE7rsmLhz9C0-aDNUd", cor: "#b81645", tinta: "#f4efe4" },
  { nome: "Falha de Cobertura", info: "41 vídeos", arte: "falha", link: lista("PLaE_mZALZ0V3lAEAvIfZC-aKf2ATIY3uy"), feed: "PLaE_mZALZ0V3lAEAvIfZC-aKf2ATIY3uy", cor: "#22456e", tinta: "#f4efe4" },
  { nome: "Liga X1", info: "9 vídeos", arte: "x1", link: lista("PLaE_mZALZ0V3iCHckHkOCmAA0kQXI4p6d"), feed: "PLaE_mZALZ0V3iCHckHkOCmAA0kQXI4p6d", cor: "#1546c9", tinta: "#ffca22" },
  { nome: "O Brabo da Cozinha", info: "6 vídeos", arte: "cozinha", link: lista("PLaE_mZALZ0V1AEuk17xiXnpJHKfCdGfNA"), feed: "PLaE_mZALZ0V1AEuk17xiXnpJHKfCdGfNA", cor: "#5c230c", tinta: "#ffb03a" },
  { nome: "Bate ou Regaça", info: "6 vídeos", arte: "regaca", link: lista("PLYl-q6mJr8NE"), feed: "PLYl-q6mJr8NE", cor: "#b8340a", tinta: "#f4efe4" },
];

/** Os mesmos links do Linktree deles, conferidos em 27/12/2026. O comercial é um formulário que só existe lá. */
export const COMERCIAL = "https://linktr.ee/podpahpodcast";
export const REDES: { nome: string; diz: string; link: string; arte: string; cor: string; tinta?: string; forma?: "redondo" | "largo" }[] = [
  { nome: "YouTube", diz: "Podpah no YouTube", link: "https://www.youtube.com/Podpah/?sub_confirmation=1", arte: "youtube", cor: "#e60012", forma: "largo" },
  { nome: "Instagram", diz: "Podpah no Instagram", link: "https://instagram.com/podpah", arte: "instagram", cor: "linear-gradient(40deg, #e8590c, #d6246e 45%, #6a2bd9)" },
  { nome: "WhatsApp", diz: "Canal do Podpah no WhatsApp", link: "https://whatsapp.com/channel/0029Vb6A0QBEVccCcPGGts16", arte: "whatsapp", cor: "#25d366", tinta: "#08070b", forma: "redondo" },
  { nome: "TikTok", diz: "Podpah no TikTok", link: "https://www.tiktok.com/@podpah", arte: "tiktok", cor: "#08070b" },
  { nome: "Spotify", diz: "Podpah no Spotify", link: "https://open.spotify.com/show/1GLSDdk9CDEwziGNIlnb8a", arte: "spotify", cor: "#1ed760", tinta: "#08070b", forma: "redondo" },
  { nome: "Cortes", diz: "Cortes Podpah no YouTube", link: "https://www.youtube.com/CortesPodpahOFICIAL/?sub_confirmation=1", arte: "cortes", cor: "url(/redes/cortes.webp) center / cover" },
  { nome: "Facebook", diz: "Podpah no Facebook", link: "https://www.facebook.com/oficialpodpah", arte: "facebook", cor: "#0866ff", forma: "redondo" },
  { nome: "LinkedIn", diz: "Podpah no LinkedIn", link: "https://www.linkedin.com/company/podpah", arte: "linkedin", cor: "#0a66c2" },
];
