// Conferido no canal oficial em 24/12/2026.
export const CANAL = "https://www.youtube.com/@Podpah";
export const video = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/** `foto` é o recorte da capa oficial, com o tamanho para reservar o espaço. */
export const EPISODIOS = [
  { nome: "TOKIODK", linhas: ["TOKIODK"], n: 1122, id: "Q4q11d1xwPY", tempo: "2h35", foto: "tokiodk", w: 1024, h: 720 },
  { nome: "IZA", linhas: ["IZA"], n: 1121, id: "eoU2pPQkyWg", tempo: "2h06", foto: "iza", w: 889, h: 721 },
  { nome: "Deborah Secco", linhas: ["DEBORAH", "SECCO"], n: 1119, id: "2CalvcMT0KE", tempo: "1h50", foto: "deborah", w: 638, h: 723 },
  { nome: "Jean Lord Silva", linhas: ["JEAN", "LORD"], n: 1117, id: "JOmKC70iFR8", tempo: "2h41", foto: "jean", w: 978, h: 733 },
  { nome: "Paulo Vieira", linhas: ["PAULO", "VIEIRA"], n: 1116, id: "HT_GHvmJhf0", tempo: "2h08", foto: "paulo", w: 1306, h: 727 },
  { nome: "Gabigol", linhas: ["GABIGOL"], n: 1115, id: "XCLQL60NSOI", tempo: "2h02", foto: "gabigol", w: 901, h: 732 },
  { nome: "Fontinnele", linhas: ["FONTINNELE"], n: 1110, id: "udy33WnpYp4", tempo: "1h58", foto: "fontinnele", w: 906, h: 717 },
];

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
  { nome: "Zico", n: 1023, id: "_S9up3mOpnY", foto: "zico", w: 537, cx: 0.54 },
  { nome: "Erika Hilton", n: 1025, id: "FGCJvRmWzjc", foto: "erika", w: 541, cx: 0.55 },
  { nome: "Rafael Leão", n: 1063, id: "IOTvd2wwwdU", foto: "leao", w: 709, cx: 0.62 },
  { nome: "Fontinnele", n: 1110, id: "udy33WnpYp4", foto: "fontinnele", w: 581, cx: 0.52 },
  { nome: "Craque Neto", n: 1093, id: "l5advc9N6nA", foto: "neto", w: 573, cx: 0.57 },
  { nome: "Kosky", n: 1061, id: "UrZHvpT37jo", foto: "kosky", w: 594, cx: 0.57 },
  { nome: "Nattan", n: 1041, id: "_eiURkGoy9o", foto: "nattan", w: 597, cx: 0.58 },
  { nome: "Antony", n: 1044, id: "jjDsSHr3uLo", foto: "antony", w: 440, cx: 0.46 },
  { nome: "Gui Santos", n: 1031, id: "Kiji7WSIsaE", foto: "gui", w: 496, cx: 0.62 },
  { nome: "Vini Maga", n: 1053, id: "GJ5q6fyeWUY", foto: "maga", w: 686, cx: 0.63 },
  { nome: "Panda", n: 1089, id: "Wzq96BIEDSE", foto: "panda", w: 668, cx: 0.59 },
  { nome: "Deborah Secco", n: 1119, id: "2CalvcMT0KE", foto: "deborah", w: 406, cx: 0.63 },
  { nome: "Kevin", n: 1048, id: "pkx6fXupkaM", foto: "kevin", w: 623, cx: 0.59 },
  { nome: "Muricy Ramalho", n: 1112, id: "wMPFkOIn4SA", foto: "muricy", w: 595, cx: 0.55 },
  { nome: "Yuri Redicopa", n: 1052, id: "fedpL8CbfWE", foto: "yuri", w: 550, cx: 0.56 },
  { nome: "Gabigol", n: 1115, id: "XCLQL60NSOI", foto: "gabigol", w: 566, cx: 0.55 },
  { nome: "MC Jacaré", n: 1092, id: "7jkX_TfkmFU", foto: "jacare", w: 424, cx: 0.61 },
  { nome: "TOKIODK", n: 1122, id: "Q4q11d1xwPY", foto: "tokiodk", w: 654, cx: 0.60 },
  { nome: "IZA", n: 1121, id: "eoU2pPQkyWg", foto: "iza", w: 567, cx: 0.49 },
  { nome: "MC Livinho", n: 1026, id: "ns0xkrA8TJo", foto: "livinho", w: 381, cx: 0.39 },
  { nome: "Jean Lord Silva", n: 1117, id: "JOmKC70iFR8", foto: "jean", w: 614, cx: 0.58 },
  { nome: "MC G15", n: 1087, id: "J_jHVwAp0Uk", foto: "g15", w: 580, cx: 0.53 },
  { nome: "Paulo Vieira", n: 1116, id: "HT_GHvmJhf0", foto: "paulo", w: 826, cx: 0.66 },
];
