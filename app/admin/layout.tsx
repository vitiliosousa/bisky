"use client";

import { AdminShell } from "@/components/AdminShell";
import { StoreProvider } from "@/lib/store";
import type { ReactNode } from "react";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <StoreProvider>
      <AdminShell>{children}</AdminShell>
    </StoreProvider>
  );
}
