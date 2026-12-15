import type { Metadata } from "next";
import { Home } from "@/components/area/Home";

export const metadata: Metadata = { title: "Home" };

export default function Pagina() {
  return <Home />;
}
