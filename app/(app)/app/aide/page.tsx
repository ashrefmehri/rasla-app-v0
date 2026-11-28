import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = { title: "Aide — Rasla" };

export default function AidePage() {
  return (
    <>
      <PageHeader title="Aide" />
      <ComingSoon />
    </>
  );
}
