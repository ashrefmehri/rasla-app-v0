import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = { title: "Assistant IA — Rasla" };

export default function AssistantPage() {
  return (
    <>
      <PageHeader title="Assistant IA" />
      <ComingSoon />
    </>
  );
}
