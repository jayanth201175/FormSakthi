import { Link } from "wouter";
import { ArrowRight, FileText, CheckCircle2, Zap, Shield, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-secondary text-secondary-foreground py-20 lg:py-32">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,var(--color-primary)_0%,transparent_50%)]" />
        <div className="container mx-auto px-4 md:px-8 relative z-10 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 space-y-8 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 text-primary-foreground font-medium text-sm border border-primary/20 backdrop-blur-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Built for India
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
              Confusing paperwork, <br/>
              <span className="text-primary">made simple.</span>
            </h1>
            <p className="text-lg md:text-xl text-secondary-foreground/80 max-w-xl mx-auto md:mx-0">
              Your AI companion for Indian government forms, scholarships, and banking applications. Upload any form and get step-by-step guidance in seconds.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <Button size="lg" asChild className="rounded-full text-base px-8 py-6 shadow-xl shadow-primary/20 hover:scale-105 transition-transform">
                <Link href="/upload">
                  Start Analyzing <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="rounded-full text-base px-8 py-6 bg-transparent border-secondary-foreground/20 hover:bg-secondary-foreground/10 text-secondary-foreground">
                <Link href="/dashboard">View Dashboard</Link>
              </Button>
            </div>
          </div>
          <div className="flex-1 w-full max-w-lg aspect-square relative rounded-3xl overflow-hidden shadow-2xl bg-secondary-foreground/5 p-4 border border-secondary-foreground/10">
             <div className="absolute inset-0 flex items-center justify-center">
                 {/* Placeholder for the generated illustration */}
                 <div className="text-center space-y-4">
                     <FileText className="w-24 h-24 text-primary mx-auto opacity-80" />
                     <p className="text-secondary-foreground/60 font-medium">Smart AI Analysis</p>
                 </div>
             </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 md:px-8">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">How FormFlow AI Works</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Three simple steps to peace of mind.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="bg-card p-8 rounded-3xl shadow-sm border border-border text-center space-y-4 relative overflow-hidden group hover:border-primary/50 transition-colors">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto text-primary group-hover:scale-110 transition-transform">
                <FileText className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold">1. Upload Form</h3>
              <p className="text-muted-foreground">Take a photo or upload a PDF of your confusing form.</p>
            </div>
            <div className="bg-card p-8 rounded-3xl shadow-sm border border-border text-center space-y-4 relative overflow-hidden group hover:border-primary/50 transition-colors">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto text-primary group-hover:scale-110 transition-transform">
                <Zap className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold">2. AI Analysis</h3>
              <p className="text-muted-foreground">Our intelligent system scans and translates complex jargon into plain English.</p>
            </div>
            <div className="bg-card p-8 rounded-3xl shadow-sm border border-border text-center space-y-4 relative overflow-hidden group hover:border-primary/50 transition-colors">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto text-primary group-hover:scale-110 transition-transform">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold">3. Get Guided</h3>
              <p className="text-muted-foreground">Follow the step-by-step guide, gather required docs, and fill it perfectly.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Features */}
      <section className="py-24 bg-accent/30 border-y border-border">
        <div className="container mx-auto px-4 md:px-8">
            <div className="max-w-3xl mx-auto text-center space-y-8">
                <Shield className="w-16 h-16 text-primary mx-auto" />
                <h2 className="text-3xl md:text-4xl font-bold text-foreground">Safe, Secure & Built for You</h2>
                <p className="text-lg text-muted-foreground">We understand the importance of your documents. FormFlow AI ensures your data is analyzed securely and never shared without permission.</p>
                <div className="flex justify-center pt-8">
                    <Button size="lg" asChild className="rounded-full shadow-lg">
                        <Link href="/upload">Try it now</Link>
                    </Button>
                </div>
            </div>
        </div>
      </section>
    </div>
  );
}
