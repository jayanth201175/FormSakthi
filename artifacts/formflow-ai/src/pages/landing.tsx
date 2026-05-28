import { Link } from "wouter";
import { ArrowRight, FileText, CheckCircle2, Zap, Shield, Sparkles, ChevronRight, Lock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { useRef } from "react";

export default function Landing() {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } },
  };

  return (
    <div className="flex flex-col w-full relative min-h-screen" ref={containerRef}>
      {/* Dynamic Background */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute inset-0 bg-background" />
        <motion.div 
          className="absolute inset-0 opacity-40 bg-gradient-radial from-primary/10 via-background to-background"
          style={{ y, opacity }}
        />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/3" />
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-32 pb-24 lg:pt-40 lg:pb-32">
        <div className="container mx-auto px-4 md:px-8 relative z-10 flex flex-col items-center">
          <motion.div 
            className="flex flex-col items-center text-center max-w-4xl mx-auto space-y-8"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <motion.div variants={itemVariants}>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card/80 backdrop-blur-md border border-primary/20 text-primary font-medium text-sm shadow-[0_0_15px_rgba(217,160,91,0.15)]">
                <Sparkles className="w-4 h-4" />
                <span>India's Most Advanced Form Assistant</span>
              </div>
            </motion.div>

            <motion.div variants={itemVariants} className="space-y-4">
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[1.05] font-outfit text-white">
                Bureaucracy, <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-amber-300 to-primary text-glow">Decoded.</span>
              </h1>
            </motion.div>

            <motion.div variants={itemVariants}>
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                Upload any confusing government form, scholarship application, or banking paperwork. FormSakthi analyzes it instantly and provides a step-by-step guide in simple terms.
              </p>
            </motion.div>

            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 pt-4 w-full sm:w-auto">
              <Link href="/upload">
                <Button size="lg" className="w-full sm:w-auto rounded-full text-base px-8 py-7 bg-primary text-primary-foreground font-bold floating-btn hover:bg-primary/90">
                  Upload Your First Form
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-full text-base px-8 py-7 border-border/50 bg-card/50 backdrop-blur-sm hover:bg-card hover:border-primary/30 transition-all text-foreground">
                  View Dashboard
                </Button>
              </Link>
            </motion.div>

            <motion.div variants={itemVariants} className="pt-8 flex items-center justify-center gap-8 text-sm text-muted-foreground font-medium">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4" /> Secure & Private
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-primary" /> Instant Analysis
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Feature Showcase */}
      <section className="py-24 relative z-10">
        <div className="container mx-auto px-4 md:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8 }}
            className="glass-card rounded-[2.5rem] p-1 border-primary/20 max-w-5xl mx-auto shadow-2xl relative overflow-hidden"
          >
             <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent pointer-events-none" />
             <div className="bg-card/90 rounded-[2.25rem] p-8 md:p-12 relative overflow-hidden">
                <div className="grid md:grid-cols-2 gap-12 items-center">
                  <div className="space-y-6">
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20">
                       <FileText className="w-7 h-7 text-primary" />
                    </div>
                    <h2 className="text-3xl md:text-4xl font-bold font-outfit">Upload anything. <br />Understand everything.</h2>
                    <p className="text-muted-foreground leading-relaxed">
                      Take a photo of a confusing document. Our AI vision system extracts every field, requirement, and common mistake, translating bureaucratic jargon into plain language.
                    </p>
                    <ul className="space-y-3 pt-4">
                      {["Automated field extraction", "Required documents checklist", "Common mistake prevention"].map(feature => (
                        <li key={feature} className="flex items-center gap-3">
                           <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                             <CheckCircle2 className="w-4 h-4" />
                           </div>
                           <span className="font-medium">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  {/* Decorative UI element representing the product */}
                  <div className="relative h-[400px] w-full rounded-2xl border border-border/50 bg-background/50 overflow-hidden shadow-inner flex flex-col">
                    <div className="h-10 border-b border-border/50 flex items-center px-4 gap-2 bg-card/50">
                      <div className="w-3 h-3 rounded-full bg-red-500/50" />
                      <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                      <div className="w-3 h-3 rounded-full bg-green-500/50" />
                    </div>
                    <div className="flex-1 p-6 space-y-4 relative">
                       <div className="w-2/3 h-6 bg-primary/20 rounded-md" />
                       <div className="w-full h-4 bg-muted rounded-md" />
                       <div className="w-4/5 h-4 bg-muted rounded-md" />
                       <div className="w-full h-32 mt-4 bg-card rounded-xl border border-border flex items-center justify-center">
                          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(38_92%_54%_/_0.15),transparent_70%)] animate-pulse" />
                          <Loader2 className="w-8 h-8 text-primary animate-spin relative z-10" />
                       </div>
                       
                       <motion.div 
                         initial={{ opacity: 0, y: 20 }}
                         animate={{ opacity: 1, y: 0 }}
                         transition={{ delay: 1, duration: 0.5 }}
                         className="absolute bottom-6 right-6 left-6 glass-card p-4 rounded-xl flex items-start gap-3"
                       >
                          <Sparkles className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-semibold text-primary">Analysis Complete</p>
                            <p className="text-xs text-muted-foreground mt-1">3 required documents found. 2 common mistakes flagged.</p>
                          </div>
                       </motion.div>
                    </div>
                  </div>
                </div>
             </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative z-10">
        <div className="container mx-auto px-4 md:px-8 text-center max-w-3xl">
           <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="space-y-8"
           >
              <h2 className="text-4xl md:text-5xl font-bold font-outfit">Ready to conquer paperwork?</h2>
              <p className="text-xl text-muted-foreground">Join thousands of Indians simplifying their lives with FormSakthi.</p>
              <Link href="/upload">
                <Button size="lg" className="rounded-full text-lg px-10 py-8 bg-primary text-primary-foreground font-bold floating-btn shadow-[0_0_30px_hsl(38_92%_54%_/_0.3)]">
                  Start Analyzing Now
                  <ChevronRight className="ml-2 h-6 w-6" />
                </Button>
              </Link>
           </motion.div>
        </div>
      </section>
    </div>
  );
}