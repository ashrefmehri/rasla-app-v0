import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = { title: "Paramètres — Rasla" };

export default function ParametresPage() {
  return (
    <>
      <PageHeader title="Paramètres" />
      <ComingSoon />
    </>
  );
}
