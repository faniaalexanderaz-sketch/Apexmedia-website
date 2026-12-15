import { Guscio } from "@/components/guscio/Guscio";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Guscio>{children}</Guscio>;
}
