import type { Metadata, Viewport } from "next";
import { Archivo, Knewave } from "next/font/google";
import "./globals.css";

const fonte = Archivo({ subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"], variable: "--fonte", display: "swap" });


const pincel = Knewave({ subsets: ["latin"], weight: "400", variable: "--pincel", display: "swap" });

export const metadata: Metadata = {
  title: "Podpah, conceito não oficial",
  description: "Site conceitual criado pela CODING. Sem vínculo com o Podpah.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#08070b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${fonte.variable} ${pincel.variable}`} suppressHydrationWarning>
      <head>
        {/* antes de pintar: quem já viu a abertura, ou chegou por âncora, entra direto */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.getItem("visto")||location.hash)document.documentElement.dataset.visto="1"}catch{}addEventListener("load",()=>setTimeout(()=>{document.documentElement.dataset.suave="1"},300))` }} />
        <noscript><style>{".entrada{display:none}.chega{visibility:visible!important}.mergulho{height:auto!important}.preso{position:static!important;height:auto!important;overflow:visible!important}.preso .canais{position:relative!important;opacity:1!important;pointer-events:auto!important}.preso .tv-canais li,.preso .tv-eps{opacity:1!important}"}</style></noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
