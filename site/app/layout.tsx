import type { Metadata, Viewport } from "next";
import { Alfa_Slab_One, Anton, Archivo } from "next/font/google";
import "./globals.css";

const fonte = Archivo({ subsets: ["latin"], axes: ["wdth"], style: ["normal", "italic"], variable: "--fonte", display: "swap" });

const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--anton", display: "swap" });
const slab = Alfa_Slab_One({ subsets: ["latin"], weight: "400", variable: "--slab", display: "swap" });

export const metadata: Metadata = {
  title: "Podpah, conceito não oficial",
  description: "Site conceitual criado pela CODING. Sem vínculo com o Podpah.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#08070b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${fonte.variable} ${anton.variable} ${slab.variable}`}>
      <body>{children}</body>
    </html>
  );
}
