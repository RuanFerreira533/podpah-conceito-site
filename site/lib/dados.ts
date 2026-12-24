// Conferido no canal oficial em 24/12/2026.
export const CANAL = "https://www.youtube.com/@Podpah";
export const video = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/** Um por letra de PODPAH, nesta ordem. `cx` é onde fica o rosto na foto. */
export const EPISODIOS = [
  { nome: "Gabigol", n: 1115, id: "XCLQL60NSOI", tempo: "2h02", foto: "gabigol", w: 856, h: 710, cx: 0.55, cor: "#ffca22", tinta: "#100e15" },
  { nome: "Deborah Secco", n: 1119, id: "2CalvcMT0KE", tempo: "1h50", foto: "deborah", w: 592, h: 700, cx: 0.64, cor: "#e8431f", tinta: "#ffffff" },
  { nome: "TOKIODK", n: 1122, id: "Q4q11d1xwPY", tempo: "2h35", foto: "tokiodk", w: 980, h: 698, cx: 0.61, cor: "#100e15", tinta: "#ffca22" },
  { nome: "IZA", n: 1121, id: "eoU2pPQkyWg", tempo: "2h06", foto: "iza", w: 845, h: 699, cx: 0.49, cor: "#1f56e0", tinta: "#ffffff" },
  { nome: "Paulo Vieira", n: 1116, id: "HT_GHvmJhf0", tempo: "2h08", foto: "paulo", w: 1261, h: 704, cx: 0.67, cor: "#0b7a47", tinta: "#ffca22" },
  { nome: "Fontinnele", n: 1110, id: "udy33WnpYp4", tempo: "1h58", foto: "fontinnele", w: 861, h: 695, cx: 0.52, cor: "#f4efe4", tinta: "#d9301f" },
];
export const ULTIMO = EPISODIOS[2];

const lista = (id: string) => `https://www.youtube.com/playlist?list=${id}`;
export const PROGRAMAS = [
  { nome: "Rango Brabo", qtd: "151 vídeos", link: lista("PLaE_mZALZ0V35Fu896C85Kulz_ZBmmCoK") },
  { nome: "Quebrada F.C.", qtd: "448 vídeos", link: lista("PLaE_mZALZ0V022Brufr_s9KDRdpV_ge8n") },
  { nome: "Podpah Visita", qtd: "128 vídeos", link: lista("PLaE_mZALZ0V2Y0MaVP_HgdDJ-g7mLX_V-") },
  { nome: "Podpaquera", qtd: "45 vídeos", link: lista("PLaE_mZALZ0V3Ah2tE7rsmLhz9C0-aDNUd") },
  { nome: "Falha de Cobertura", qtd: "41 vídeos", link: lista("PLaE_mZALZ0V3lAEAvIfZC-aKf2ATIY3uy") },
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
