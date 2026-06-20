"use client";

import { ToastProvider } from "@/components/ui/toast";
import { CommandPalette } from "@/components/command-palette";

/**
 * Client-side chrome shared by all authed pages: toast host + ⌘K command
 * palette. Wraps the page tree so any descendant can call useToast().
 */
export function AppChrome({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      {children}
      <CommandPalette />
    </ToastProvider>
  );
}
