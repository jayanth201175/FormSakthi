import { useGetDashboardStats, useGetRecentForms } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Clock, CheckCircle, MessageCircle, ArrowRight, Loader2, Plus, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: recentForms, isLoading: formsLoading } = useGetRecentForms();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="container mx-auto px-4 md:px-8 py-12 space-y-10 min-h-screen">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div>
          <h1 className="text-4xl font-bold text-foreground font-outfit flex items-center gap-3">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">Your intelligent paperwork hub.</p>
        </div>
        <Link href="/upload">
          <Button size="lg" className="rounded-full shadow-lg floating-btn w-full md:w-auto bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="mr-2 h-5 w-5" /> New Analysis
          </Button>
        </Link>
      </motion.div>

      {statsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => (
             <div key={i} className="h-32 glass-card rounded-2xl animate-pulse bg-muted/20" />
          ))}
        </div>
      ) : stats ? (
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          <motion.div variants={itemVariants}>
            <Card className="glass-card hover:border-primary/30 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Forms</CardTitle>
                <div className="p-2 bg-primary/10 rounded-lg"><FileText className="h-4 w-4 text-primary" /></div>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold font-outfit">{stats.totalForms}</div>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div variants={itemVariants}>
            <Card className="glass-card hover:border-primary/30 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Analyzed</CardTitle>
                <div className="p-2 bg-green-500/10 rounded-lg"><CheckCircle className="h-4 w-4 text-green-500" /></div>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold font-outfit">{stats.analyzedForms}</div>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div variants={itemVariants}>
            <Card className="glass-card hover:border-primary/30 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
                <div className="p-2 bg-amber-500/10 rounded-lg"><Clock className="h-4 w-4 text-amber-500" /></div>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold font-outfit">{stats.pendingForms}</div>
              </CardContent>
            </Card>
          </motion.div>
          <motion.div variants={itemVariants}>
            <Card className="glass-card hover:border-primary/30 transition-colors">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Questions Asked</CardTitle>
                <div className="p-2 bg-blue-500/10 rounded-lg"><MessageCircle className="h-4 w-4 text-blue-500" /></div>
              </CardHeader>
              <CardContent>
                <div className="text-4xl font-bold font-outfit">{stats.totalChats}</div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      ) : null}

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="space-y-6 pt-4"
      >
        <div className="flex items-center gap-2">
           <Zap className="h-5 w-5 text-primary" />
           <h2 className="text-2xl font-bold font-outfit">Recent Forms</h2>
        </div>
        
        {formsLoading ? (
            <div className="h-48 glass-card rounded-2xl flex items-center justify-center">
               <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        ) : recentForms && recentForms.length > 0 ? (
          <motion.div 
             variants={containerVariants}
             initial="hidden"
             animate="visible"
             className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {recentForms.map((form) => (
              <motion.div key={form.id} variants={itemVariants} className="h-full">
                <Link href={`/forms/${form.id}`} className="block h-full">
                  <Card className="glass-card cursor-pointer hover:border-primary/50 hover:bg-card transition-all duration-300 h-full flex flex-col group relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <CardHeader className="pb-4 relative z-10">
                      <CardTitle className="text-lg line-clamp-1 group-hover:text-primary transition-colors">
                          {form.originalName}
                      </CardTitle>
                      <div className="text-sm text-muted-foreground">
                         {new Date(form.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </div>
                    </CardHeader>
                    <CardContent className="mt-auto pt-0 flex justify-between items-center relative z-10">
                      <div className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${
                          form.status === 'done' ? 'bg-green-500/10 text-green-500 border-green-500/20' :
                          form.status === 'analyzing' ? 'bg-primary/10 text-primary border-primary/20' :
                          form.status === 'error' ? 'bg-destructive/10 text-destructive border-destructive/20' :
                          'bg-muted text-muted-foreground border-border'
                      }`}>
                          {form.status.toUpperCase()}
                      </div>
                      <div className="w-8 h-8 rounded-full bg-muted group-hover:bg-primary group-hover:text-primary-foreground flex items-center justify-center transition-colors">
                        <ArrowRight className="h-4 w-4" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <Card className="glass-card py-16 border-dashed">
            <CardContent className="flex flex-col items-center justify-center text-center space-y-6 pb-0">
              <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-2 ring-8 ring-primary/5">
                <FileText className="h-10 w-10" />
              </div>
              <div className="space-y-2">
                <h3 className="font-outfit font-bold text-2xl">No forms analyzed yet</h3>
                <p className="text-muted-foreground max-w-md mx-auto">Upload your first document to experience the power of AI-assisted form filling.</p>
              </div>
              <Link href="/upload">
                <Button size="lg" className="rounded-full mt-4 floating-btn bg-primary text-primary-foreground px-8">
                   Upload Document
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </motion.div>
    </div>
  );
}