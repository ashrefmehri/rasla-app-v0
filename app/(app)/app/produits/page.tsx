import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = { title: "Produits — Rasla" };

export default function ProduitsPage() {
  return (
    <>
      <PageHeader title="Produits" />
      <ComingSoon />
    </>
  );
}
