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
