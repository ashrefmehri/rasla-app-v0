import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = { title: "Commandes — Rasla" };

export default function CommandesPage() {
  return (
    <>
      <PageHeader title="Commandes" />
      <ComingSoon />
    </>
  );
}
