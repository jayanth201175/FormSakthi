import { Link } from "wouter";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="container mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="bg-primary text-primary-foreground p-1.5 rounded-lg shadow-lg shadow-primary/30">
            <Sparkles className="h-5 w-5" />
          </div>
          <span className="font-extrabold text-xl tracking-tight">
            <span className="text-foreground">Form</span><span className="text-primary">Sakthi</span>
          </span>
        </Link>
        <nav className="flex items-center gap-4">
          <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Dashboard
          </Link>
          <Button asChild className="rounded-full px-6 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/35 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200">
            <Link href="/upload">Upload Form</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
