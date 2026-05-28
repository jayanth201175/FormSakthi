import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sparkles, UploadCloud } from "lucide-react";
import { motion } from "framer-motion";

export function Navbar() {
  const [location] = useLocation();

  return (
    <motion.header 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="sticky top-0 z-50 w-full glass-card border-b border-white/5 bg-background/60 backdrop-blur-xl"
    >
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group cursor-pointer" data-testid="link-home">
          <div className="bg-primary/10 p-2 rounded-xl border border-primary/20 group-hover:bg-primary/20 transition-colors shadow-[0_0_10px_hsl(var(--primary)/0.1)]">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <span className="font-outfit font-bold text-xl tracking-tight text-white flex items-center">
            Form<span className="text-primary text-glow ml-0.5">Sakthi</span>
          </span>
        </Link>

        <nav className="flex items-center gap-4 sm:gap-6">
          <Link href="/dashboard" className={`text-sm font-medium transition-colors hover:text-primary ${location.startsWith('/dashboard') || location.startsWith('/forms') ? 'text-primary text-glow' : 'text-muted-foreground'}`} data-testid="link-dashboard">
            Dashboard
          </Link>
          
          <Link href="/upload" data-testid="link-upload">
            <Button size="sm" className="floating-btn rounded-full px-4 sm:px-5 bg-primary text-primary-foreground font-semibold hover:bg-primary/90 shadow-[0_0_15px_hsl(var(--primary)/0.2)]">
              <UploadCloud className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Upload Form</span>
            </Button>
          </Link>
        </nav>
      </div>
    </motion.header>
  );
}