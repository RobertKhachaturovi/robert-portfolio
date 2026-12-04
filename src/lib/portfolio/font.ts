import { Fredoka, Nunito } from "next/font/google";

export const nunitoPortfolio = Nunito({
  subsets: ["latin"],
  weight: ["500", "800", "900"],
  display: "swap",
  variable: "--font-portfolio-nunito",
});

export const fredokaPortfolio = Fredoka({
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
  variable: "--font-portfolio-fredoka",
});