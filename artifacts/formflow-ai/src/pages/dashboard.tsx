import { useGetDashboardStats, useGetRecentForms } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Clock, CheckCircle, MessageCircle, ArrowRight, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: recentForms, isLoading: formsLoading } = useGetRecentForms();

  return (
    <div className="container mx-auto px-4 md:px-8 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back. Here is your recent activity.</p>
        </div>
        <Button asChild className="rounded-full shadow-md w-full md:w-auto">
          <Link href="/upload">
            <Plus className="mr-2 h-4 w-4" /> New Form
          </Link>
        </Button>
      </div>

      {statsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1,2,3,4].map(i => (
             <Card key={i} className="animate-pulse">
                <CardHeader className="pb-2"><div className="h-4 bg-muted rounded w-1/2"></div></CardHeader>
                <CardContent><div className="h-8 bg-muted rounded w-1/3"></div></CardContent>
             </Card>
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="border-border shadow-sm hover:border-primary/20 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Forms</CardTitle>
              <FileText className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.totalForms}</div>
            </CardContent>
          </Card>
          <Card className="border-border shadow-sm hover:border-primary/20 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">Analyzed</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.analyzedForms}</div>
            </CardContent>
          </Card>
          <Card className="border-border shadow-sm hover:border-primary/20 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pending</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.pendingForms}</div>
            </CardContent>
          </Card>
          <Card className="border-border shadow-sm hover:border-primary/20 transition-colors">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">Questions Asked</CardTitle>
              <MessageCircle className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.totalChats}</div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-foreground">Recent Forms</h2>
        {formsLoading ? (
            <div className="h-32 flex items-center justify-center border rounded-2xl bg-card">
               <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
        ) : recentForms && recentForms.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentForms.map((form) => (
              <Link key={form.id} href={`/forms/${form.id}`}>
                <Card className="cursor-pointer hover:border-primary/50 transition-colors h-full flex flex-col group">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base line-clamp-1 group-hover:text-primary transition-colors">
                        {form.originalName}
                    </CardTitle>
                    <div className="text-xs text-muted-foreground">
                       {new Date(form.createdAt).toLocaleDateString()}
                    </div>
                  </CardHeader>
                  <CardContent className="mt-auto pt-0 flex justify-between items-center">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                        form.status === 'done' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                        form.status === 'analyzing' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                        form.status === 'error' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                        'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                    }`}>
                        {form.status.charAt(0).toUpperCase() + form.status.slice(1)}
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card className="bg-card border-dashed py-12">
            <CardContent className="flex flex-col items-center justify-center text-center space-y-4 pb-0">
              <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mb-2">
                <FileText className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-medium text-lg">No forms yet</h3>
                <p className="text-muted-foreground text-sm max-w-sm">Upload your first form to get AI-powered step-by-step guidance.</p>
              </div>
              <Button asChild className="rounded-full mt-4">
                 <Link href="/upload">Upload your first form</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
