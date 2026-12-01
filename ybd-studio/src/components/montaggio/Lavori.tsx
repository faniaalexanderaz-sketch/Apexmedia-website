"use client";

import { useState } from "react";
import type { Lavoro } from "@/lib/portfolio";
import Timeline from "./Timeline";
import Lettore from "./Lettore";

export default function Lavori() {
  const [aperto, setAperto] = useState<Lavoro | null>(null);
  return (
    <>
      <Timeline onApri={setAperto} />
      <Lettore lavoro={aperto} onChiudi={() => setAperto(null)} />
    </>
  );
}
