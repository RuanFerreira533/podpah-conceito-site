// Conferido no canal oficial em 24/12/2026.
export const CANAL = "https://www.youtube.com/@Podpah";
export const video = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/** Os donos da casa. Fotos das capas oficiais 807, 797 e 1094; `cx` é onde fica o rosto e `k` iguala o tamanho das cabeças. */
export const DUPLA = [
  { nome: "Igão", n: 807, id: "FA8IU9OJHCo", fotos: [{ arq: "igao", w: 795, h: 713, cx: 0.548, k: 1 }, { arq: "igao-oculos", w: 625, h: 533, cx: 0.531, k: 1 }] },
  { nome: "Mítico", n: 797, id: "d-mnf0xBHu0", fotos: [{ arq: "mitico", w: 762, h: 712, cx: 0.561, k: 1 }, { arq: "mitico-oculos", w: 567, h: 522, cx: 0.441, k: 0.9 }] },
];
/** Último episódio só com os dois. */
export const ULTIMO = { id: "Nv-X16VbC6s", n: 1118 };

const lista = (id: string) => `https://www.youtube.com/playlist?list=${id}`;
/** Os dois canais do próprio Podpah e os programas, que são listas do canal principal. Canais avulsos com o nome dos programas são de fã. */
export const CANAIS: { nome: string; titulo?: string; info: string; arte: string; foto?: string; y?: number; link: string }[] = [
  { nome: "Podpah TV", titulo: "Podpah", info: "10,4 mi de inscritos", arte: "tv", link: CANAL },
  { nome: "Cortes Podpah", info: "3,04 mi de inscritos", arte: "cortes", foto: "cortes", y: 78, link: "https://www.youtube.com/@CortesPodpahOFICIAL" },
  { nome: "Quebrada F.C.", info: "448 vídeos", arte: "quebrada", foto: "quebrada", link: lista("PLaE_mZALZ0V022Brufr_s9KDRdpV_ge8n") },
  { nome: "Rango Brabo", info: "152 vídeos", arte: "rango", foto: "rango", link: lista("PLaE_mZALZ0V35Fu896C85Kulz_ZBmmCoK") },
  { nome: "Podpah Podcast", info: "1.137 episódios", arte: "podcast", foto: "podcast", y: 88, link: lista("PLaE_mZALZ0V2E0lVJowee_oerd3OMvyJu") },
  { nome: "Podpah Visita", info: "128 vídeos", arte: "visita", foto: "visita", link: lista("PLaE_mZALZ0V2Y0MaVP_HgdDJ-g7mLX_V-") },
  { nome: "Batalha da Aldeia", info: "128 vídeos", arte: "aldeia", foto: "aldeia", link: lista("PLaE_mZALZ0V0YaGGaU4c0Z8U5q9POLfHr") },
  { nome: "Podpaquera", info: "45 vídeos", arte: "paquera", foto: "paquera", link: lista("PLaE_mZALZ0V3Ah2tE7rsmLhz9C0-aDNUd") },
  { nome: "Falha de Cobertura", info: "41 vídeos", arte: "falha", foto: "falha", link: lista("PLaE_mZALZ0V3lAEAvIfZC-aKf2ATIY3uy") },
  { nome: "Liga X1", info: "9 vídeos", arte: "x1", foto: "x1", link: lista("PLaE_mZALZ0V3iCHckHkOCmAA0kQXI4p6d") },
  { nome: "O Brabo da Cozinha", info: "6 vídeos", arte: "cozinha", foto: "cozinha", link: lista("PLaE_mZALZ0V1AEuk17xiXnpJHKfCdGfNA") },
  { nome: "Bate ou Regaça", info: "6 vídeos", arte: "regaca", foto: "regaca", link: lista("PLYl-q6mJr8NE") },
];

/** Todos sozinhos na capa. `w` para 460 de altura; `cx` é onde fica o rosto, para alinhar a fileira. */
export const CONVIDADOS = [
  { nome: "Zico", n: 1023, id: "_S9up3mOpnY", foto: "zico", w: 525, cx: 0.55 },
  { nome: "Erika Hilton", n: 1025, id: "FGCJvRmWzjc", foto: "erika", w: 529, cx: 0.55 },
  { nome: "Rafael Leão", n: 1063, id: "IOTvd2wwwdU", foto: "leao", w: 701, cx: 0.62 },
  { nome: "Fontinnele", n: 1110, id: "udy33WnpYp4", foto: "fontinnele", w: 570, cx: 0.52 },
  { nome: "Craque Neto", n: 1093, id: "l5advc9N6nA", foto: "neto", w: 562, cx: 0.57 },
  { nome: "Kosky", n: 1061, id: "UrZHvpT37jo", foto: "kosky", w: 583, cx: 0.58 },
  { nome: "Nattan", n: 1041, id: "_eiURkGoy9o", foto: "nattan", w: 587, cx: 0.58 },
  { nome: "Antony", n: 1044, id: "jjDsSHr3uLo", foto: "antony", w: 425, cx: 0.46 },
  { nome: "Gui Santos", n: 1031, id: "Kiji7WSIsaE", foto: "gui", w: 482, cx: 0.63 },
  { nome: "Vini Maga", n: 1053, id: "GJ5q6fyeWUY", foto: "maga", w: 678, cx: 0.64 },
  { nome: "Panda", n: 1089, id: "Wzq96BIEDSE", foto: "panda", w: 660, cx: 0.59 },
  { nome: "Deborah Secco", n: 1119, id: "2CalvcMT0KE", foto: "deborah", w: 389, cx: 0.64 },
  { nome: "Kevin", n: 1048, id: "pkx6fXupkaM", foto: "kevin", w: 614, cx: 0.59 },
  { nome: "Muricy Ramalho", n: 1112, id: "wMPFkOIn4SA", foto: "muricy", w: 585, cx: 0.55 },
  { nome: "Yuri Redicopa", n: 1052, id: "fedpL8CbfWE", foto: "yuri", w: 538, cx: 0.56 },
  { nome: "Gabigol", n: 1115, id: "XCLQL60NSOI", foto: "gabigol", w: 555, cx: 0.55 },
  { nome: "MC Jacaré", n: 1092, id: "7jkX_TfkmFU", foto: "jacare", w: 405, cx: 0.62 },
  { nome: "TOKIODK", n: 1122, id: "Q4q11d1xwPY", foto: "tokiodk", w: 646, cx: 0.61 },
  { nome: "IZA", n: 1121, id: "eoU2pPQkyWg", foto: "iza", w: 556, cx: 0.49 },
  { nome: "MC Livinho", n: 1026, id: "ns0xkrA8TJo", foto: "livinho", w: 364, cx: 0.38 },
  { nome: "Jean Lord Silva", n: 1117, id: "JOmKC70iFR8", foto: "jean", w: 604, cx: 0.58 },
  { nome: "MC G15", n: 1087, id: "J_jHVwAp0Uk", foto: "g15", w: 570, cx: 0.53 },
  { nome: "Paulo Vieira", n: 1116, id: "HT_GHvmJhf0", foto: "paulo", w: 824, cx: 0.67 },
];
