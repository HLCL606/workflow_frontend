import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "新建应用 · Flowline",
};

export default function NewAppLayout({ children }: { children: ReactNode }) {
  return children;
}
