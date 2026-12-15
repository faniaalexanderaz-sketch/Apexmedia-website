import type { Metadata } from "next";
import { Checkout } from "@/components/shop/Checkout";

export const metadata: Metadata = {
  title: "Cassa",
  robots: { index: false },
};

export default function Cassa() {
  return (
    <section className="contenitore pt-[calc(var(--header)+3.5rem)] pb-24">
      <Checkout />
    </section>
  );
}
