import { Suspense } from "react";
import { GuidePanel } from "@/components/guia/GuidePanel";

export const metadata = { title: "Guía · Mentio" };

export default function GuiaPage() {
  return (
    <Suspense>
      <GuidePanel />
    </Suspense>
  );
}
