import type { Viewport } from "next";
import { RootShell } from "../components/RootShell";
import { baseMetadata } from "../lib/seo";

export const metadata = baseMetadata("es");
export const viewport: Viewport = { themeColor: "#0a0a0a", colorScheme: "dark" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootShell locale="es">{children}</RootShell>;
}
