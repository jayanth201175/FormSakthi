import { Link } from "wouter";
import { ArrowRight, FileText, CheckCircle2, Zap, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="flex flex-col w-full">
      {/* Hero */}
      <section className="relative overflow-hidden py-24 lg:py-36">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(38_92%_54%_/_0.08)_0%,transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,hsl(228_80%_40%_/_0.06)_0%,transparent_50%)]" />
        <div className="container mx-auto px-4 md:px-8 relative z-10 flex flex-col md:flex-row items-center gap-16">
          <div className="flex-1 space-y-8 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary font-semibold text-sm border border-primary/20">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Built for India
            </div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-[1.05]">
              Confusing paperwork,{" "}
              <span className="text-primary">made simple.</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-xl mx-auto md:mx-0 leading-relaxed">
              Your AI companion for Indian government forms, scholarships, and banking applications. Upload any form and get step-by-step guidance in seconds.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <Button size="lg" asChild className="rounded-full text-base px-8 py-6 shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 hover:-translate-y-1 active:translate-y-0 transition-all duration-200 font-semibold">
                <Link href="/upload">
                  Start Analyzing <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="rounded-full text-base px-8 py-6 border-border hover:bg-card hover:-translate-y-1 active:translate-y-0 transition-all duration-200 text-foreground">
                <Link href="/dashboard">View Dashboard</Link>
              </Button>
            </div>
          </div>
          <div className="flex-1 w-full max-w-md">
            <div className="relative rounded-3xl p-8 border border-border bg-card shadow-2xl shadow-black/50">
              <div className="absolute inset-0 rounded-3xl bg-[radial-gradient(circle_at_top_right,hsl(38_92%_54%_/_0.05),transparent_60%)]" />
              <div className="relative flex flex-col items-center gap-6 text-center">
                <div className="w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center shadow-lg shadow-primary/10">
                  <FileText className="w-10 h-10 text-primary" />
                </div>
                <div className="space-y-2">
                  <p className="text-foreground font-semibold text-lg">Smart AI Analysis</p>
                  <p className="text-muted-foreground text-sm">Upload any form — get instant, clear guidance</p>
                </div>
                <div className="w-full space-y-3 pt-2">
                  {["Field-by-field guidance", "Document checklist", "Common mistake alerts", "AI chat assistant"].map((f) => (
                    <div key={f} className="flex items-center gap-3 text-sm bg-muted/40 rounded-xl px-4 py-2.5 border border-border/50">
                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                      <span className="text-foreground/80">{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 border-t border-border">
        <div className="container mx-auto px-4 md:px-8">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold">How FormSakthi Works</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Three simple steps to peace of mind.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              { icon: FileText, step: "1", title: "Upload Form", desc: "Take a photo or upload a PDF of any confusing form." },
              { icon: Zap, step: "2", title: "AI Analysis", desc: "Our AI reads the form and breaks down every field in plain language." },
              { icon: CheckCircle2, step: "3", title: "Get Guided", desc: "Follow clear bullet-point steps, gather docs, and fill it right." },
            ].map(({ icon: Icon, step, title, desc }) => (
              <div key={step} className="group bg-card p-8 rounded-3xl border border-border hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1 transition-all duration-300 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-primary bg-primary/10 border border-primary/20 rounded-full w-7 h-7 flex items-center justify-center">{step}</span>
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 border-t border-border">
        <div className="container mx-auto px-4 md:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-8 bg-card rounded-3xl p-12 border border-border shadow-2xl shadow-black/30 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(38_92%_54%_/_0.06),transparent_60%)]" />
            <div className="relative">
              <Shield className="w-14 h-14 text-primary mx-auto mb-6 opacity-90" />
              <h2 className="text-3xl md:text-4xl font-bold">Safe, Secure and Built for You</h2>
              <p className="text-muted-foreground mt-4 mb-8 max-w-xl mx-auto">We understand your documents are sensitive. FormSakthi analyzes them securely and never stores personal information after your session.</p>
              <Button size="lg" asChild className="rounded-full px-10 shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 hover:-translate-y-1 active:translate-y-0 transition-all duration-200 font-semibold">
                <Link href="/upload">Try it now</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
