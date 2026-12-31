import type { Metadata } from "next";
import { Oggi } from "@/components/Oggi";
export const metadata: Metadata = { title: "Oggi" };
export default function P() { return <Oggi />; }
