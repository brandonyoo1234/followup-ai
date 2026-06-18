import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <span className="mono text-5xl font-bold tracking-tighter text-accent">
        404
      </span>
      <p className="mono mt-4 text-sm text-ink-secondary cursor-blink">
        // this page doesn&apos;t exist
      </p>
      <Button asChild variant="outline" className="mt-8">
        <Link href="/">Back home</Link>
      </Button>
    </main>
  );
}
