import type { Metadata } from "next";
import { Root } from "../../root";

export const metadata: Metadata = { title: "Liniya \u00b7 Beauty salon" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Root lang="en">{children}</Root>;
}
