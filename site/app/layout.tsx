import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";

const fonte = Archivo({ subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"], variable: "--fonte", display: "swap" });


export const metadata: Metadata = {
  title: "Podpah, conceito não oficial",
  description: "Site conceitual criado pela CODING. Sem vínculo com o Podpah.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#08070b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={fonte.variable} suppressHydrationWarning>
      <head>
        {/* antes de pintar: quem já viu a abertura, ou chegou por outra página ou âncora, entra direto */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.getItem("visto")||location.hash||location.pathname!="/")document.documentElement.dataset.visto="1"}catch{}` }} />
        <noscript><style>{".entrada{display:none}.entrada+.portas{visibility:visible!important}"}</style></noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
