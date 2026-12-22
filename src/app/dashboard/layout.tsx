import type { Metadata } from "next";
import { baseMetadata, baseViewport, Document } from "@/components/layout/Document";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const viewport = baseViewport;

export const metadata: Metadata = {
  ...baseMetadata,
  title: "Studio dashboard",
  robots: { index: false, follow: false },
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Document lang="de">
      <DashboardShell>{children}</DashboardShell>
    </Document>
  );
}
