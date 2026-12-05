import type { ReactNode } from "react";
import { AppShell } from "@/components/AppShell";
import { AuthGate } from "@/components/AuthGate";
import { TodosProvider } from "@/lib/todos";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGate>
      <TodosProvider>
        <AppShell>{children}</AppShell>
      </TodosProvider>
    </AuthGate>
  );
}
