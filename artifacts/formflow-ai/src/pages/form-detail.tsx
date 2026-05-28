import { useParams, useLocation } from "wouter";
import { 
  useGetForm, 
  useGetFormAnalysis, 
  useAnalyzeForm, 
  useDeleteForm,
  getGetFormQueryKey,
  getGetFormAnalysisQueryKey
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  FileText, Trash2, ArrowLeft, AlertCircle, 
  CheckCircle2, Loader2, Info, CheckSquare, Sparkles, LayoutList
} from "lucide-react";
import ChatPanel from "./chat-panel";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";

export default function FormDetail() {
  const params = useParams<{ id: string }>();
  const id = params.id ? parseInt(params.id) : 0;
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: form, isLoading: isLoadingForm } = useGetForm(id, {
    query: {
      enabled: !!id,
      queryKey: getGetFormQueryKey(id),
      refetchInterval: (query) => query.state.data?.status === "analyzing" ? 2000 : false,
    }
  });

  const { data: analysis } = useGetFormAnalysis(id, {
    query: {
      enabled: !!id && form?.status === "done",
      queryKey: getGetFormAnalysisQueryKey(id),
    }
  });

  const analyzeMutation = useAnalyzeForm({
    mutation: {
      onSuccess: () => {
        toast({ title: "Neural extraction initiated" });
        queryClient.invalidateQueries({ queryKey: getGetFormQueryKey(id) });
      },
    }
  });

  const deleteMutation = useDeleteForm({
    mutation: {
      onSuccess: () => {
        toast({ title: "Form purged from secure vault" });
        setLocation("/dashboard");
      },
    }
  });

  if (!id) return null;

  if (isLoadingForm) {
    return (
      <div className="container max-w-6xl mx-auto py-12 px-4 space-y-8 min-h-screen">
        <div className="h-12 w-64 bg-muted/20 animate-pulse rounded-lg" />
        <div className="h-96 w-full glass-card animate-pulse rounded-[2rem]" />
      </div>
    );
  }

  if (!form) return null;

  const parsedFields = analysis?.fields ? JSON.parse(analysis.fields) : [];
  const rawChecklist = analysis?.documentChecklist ? JSON.parse(analysis.documentChecklist) : [];
  const rawMistakes = analysis?.commonMistakes ? JSON.parse(analysis.commonMistakes) : [];

  // Normalise checklist — AI sometimes returns objects {document, mandatory, notes}
  const parsedChecklist: { label: string; mandatory?: boolean; notes?: string }[] = rawChecklist.map((item: any) => {
    if (typeof item === "string") return { label: item };
    return { label: item.document ?? item.name ?? String(item), mandatory: item.mandatory, notes: item.notes };
  });

  // Normalise mistakes — AI sometimes returns objects {mistake, tip} or similar
  const parsedMistakes: string[] = rawMistakes.map((item: any) => {
    if (typeof item === "string") return item;
    return item.mistake ?? item.tip ?? item.description ?? JSON.stringify(item);
  });

  return (
    <div className="container max-w-6xl mx-auto py-8 lg:py-12 px-4 space-y-8 min-h-screen">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 glass-card p-6 rounded-[2rem] border-primary/10"
      >
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/dashboard")} className="rounded-full bg-muted/50 hover:bg-primary/20 hover:text-primary">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold font-outfit text-white flex items-center gap-3">
              <div className="p-2 bg-primary/20 rounded-lg"><FileText className="h-5 w-5 text-primary" /></div>
              {form.originalName}
            </h1>
            <div className="flex items-center gap-3 mt-2">
              <Badge variant="outline" className={`font-mono border-primary/30 ${
                form.status === "done" ? "bg-green-500/10 text-green-400" :
                form.status === "analyzing" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
              }`}>
                <span className="flex items-center gap-1.5">
                  {form.status === "analyzing" && <Loader2 className="w-3 h-3 animate-spin" />}
                  {form.status.toUpperCase()}
                </span>
              </Badge>
              {form.formType && <span className="text-sm text-muted-foreground">{form.formType}</span>}
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          {form.status === "pending" && (
            <Button 
              onClick={() => analyzeMutation.mutate({ id })} 
              disabled={analyzeMutation.isPending}
              className="rounded-full floating-btn bg-primary text-primary-foreground font-semibold"
            >
              {analyzeMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              Extract & Analyze
            </Button>
          )}
          <Button variant="outline" onClick={() => { if (confirm("Delete this form?")) deleteMutation.mutate({ id }); }} disabled={deleteMutation.isPending} className="rounded-full border-border/50 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {form.status === "analyzing" && (
          <motion.div
            key="analyzing"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="w-full glass-card border-primary/30 rounded-[2rem] p-16 relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(38_92%_54%_/_0.1),transparent_70%)] animate-pulse" />
            <div className="flex flex-col items-center justify-center text-center space-y-8 relative z-10">
              <div className="relative">
                 <div className="absolute inset-0 border-4 border-primary rounded-full animate-ping opacity-20" />
                 <div className="w-24 h-24 bg-card rounded-full border-4 border-primary/50 flex items-center justify-center shadow-[0_0_30px_hsl(var(--primary)/0.3)]">
                   <Sparkles className="w-10 h-10 text-primary animate-pulse" />
                 </div>
              </div>
              <div className="space-y-3">
                <h3 className="text-3xl font-bold font-outfit text-white">Neural Extraction in Progress</h3>
                <p className="text-muted-foreground text-lg max-w-md mx-auto">
                  Decoding bureaucratic language, mapping required fields, and generating your custom guide...
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {form.status === "done" && analysis && (
          <motion.div
            key="done"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            <div className="lg:col-span-8 space-y-6">
              <Tabs defaultValue="fields" className="w-full">
                <TabsList className="w-full glass-card bg-card/40 p-1.5 rounded-2xl grid grid-cols-4 h-auto border-white/5">
                  <TabsTrigger value="overview" className="rounded-xl py-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all">Overview</TabsTrigger>
                  <TabsTrigger value="fields" className="rounded-xl py-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all">Field Guide</TabsTrigger>
                  <TabsTrigger value="documents" className="rounded-xl py-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all">Checklist</TabsTrigger>
                  <TabsTrigger value="tips" className="rounded-xl py-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all">Tips</TabsTrigger>
                </TabsList>
                
                <TabsContent value="overview" className="mt-6 space-y-6 outline-none">
                  <Card className="glass-card rounded-[2rem] border-white/5 overflow-hidden relative">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[80px]" />
                    <CardHeader>
                      <CardTitle className="text-2xl font-outfit">Form Intelligence</CardTitle>
                      <CardDescription className="text-lg">{analysis.formTitle}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-foreground/90 leading-relaxed text-lg">{analysis.summary}</p>
                    </CardContent>
                  </Card>
                  
                  {analysis.eligibility && (
                    <Card className="glass-card rounded-[2rem] border-green-500/20 bg-green-500/5">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-3 text-green-400 font-outfit">
                          <CheckCircle2 className="h-6 w-6" /> Eligibility Rules
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-foreground/90 leading-relaxed">{analysis.eligibility}</p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>

                <TabsContent value="fields" className="mt-6 space-y-6 outline-none">
                  <div className="flex items-center gap-3 mb-4">
                     <LayoutList className="w-5 h-5 text-primary" />
                     <h3 className="text-xl font-bold font-outfit">Step-by-step Field Guide</h3>
                  </div>
                  {parsedFields.length > 0 ? (
                    <div className="space-y-4">
                      {parsedFields.map((field: any, idx: number) => (
                        <motion.div 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          key={idx}
                        >
                          <Card className="glass-card rounded-2xl border-white/5 hover:border-primary/30 transition-colors">
                            <CardHeader className="pb-3 bg-muted/10 border-b border-white/5">
                              <CardTitle className="text-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <span className="text-primary font-outfit font-bold">{field.fieldName}</span>
                                {field.format && <Badge variant="outline" className="font-mono text-xs bg-card">{field.format}</Badge>}
                              </CardTitle>
                              <CardDescription className="text-base text-foreground/80">{field.meaning}</CardDescription>
                            </CardHeader>
                            <CardContent className="pt-4 space-y-4">
                              <div className="bg-primary/5 border border-primary/20 p-4 rounded-xl">
                                <strong className="text-primary block mb-1 text-sm uppercase tracking-wider">ACTION REQUIRED</strong>
                                <span className="text-foreground/90">{field.whatToWrite}</span>
                              </div>
                              {field.example && (
                                <div className="text-sm flex items-start gap-2">
                                  <span className="text-muted-foreground uppercase tracking-wider text-xs font-bold mt-1">Example</span>
                                  <span className="font-mono text-sm bg-muted px-3 py-1.5 rounded-lg text-foreground border border-border">{field.example}</span>
                                </div>
                              )}
                              {field.commonMistake && (
                                <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive mt-4">
                                  <AlertCircle className="h-4 w-4" />
                                  <AlertDescription className="font-medium ml-2">
                                    Avoid: {field.commonMistake}
                                  </AlertDescription>
                                </Alert>
                              )}
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-center py-12 glass-card rounded-[2rem]">No fields could be extracted cleanly.</p>
                  )}
                </TabsContent>

                <TabsContent value="documents" className="mt-6 outline-none">
                  <Card className="glass-card rounded-[2rem] border-white/5">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-3 font-outfit text-2xl">
                        <CheckSquare className="h-6 w-6 text-primary" />
                        Required Arsenal
                      </CardTitle>
                      <CardDescription className="text-base">Gather these before you begin filling.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      {parsedChecklist.length > 0 ? (
                        <ul className="space-y-4">
                          {parsedChecklist.map((doc, idx) => (
                            <motion.li 
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.1 }}
                              key={idx} 
                              className="flex items-start gap-4 p-4 rounded-xl hover:bg-muted/30 transition-colors border border-transparent hover:border-border/50"
                            >
                              <div className="h-6 w-6 rounded-md border-2 border-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                                <div className="h-3 w-3 bg-primary rounded-sm opacity-0 hover:opacity-100 transition-opacity cursor-pointer"></div>
                              </div>
                              <div className="flex-1">
                                <span className="text-lg text-foreground/90">{doc.label}</span>
                                {doc.mandatory === false && (
                                  <span className="ml-2 text-xs text-muted-foreground">(optional)</span>
                                )}
                                {doc.notes && (
                                  <p className="text-sm text-muted-foreground mt-1">{doc.notes}</p>
                                )}
                              </div>
                            </motion.li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-muted-foreground py-8">No specific documents listed.</p>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="tips" className="mt-6 space-y-6 outline-none">
                  <Card className="glass-card rounded-[2rem] border-amber-500/20 bg-amber-500/5">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-3 text-amber-500 font-outfit text-2xl">
                        <AlertCircle className="h-6 w-6" />
                        Critical Pitfalls
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {parsedMistakes.length > 0 ? (
                        <ul className="space-y-4">
                          {parsedMistakes.map((mistake: string, idx: number) => (
                            <li key={idx} className="flex items-start gap-3 bg-card/50 p-4 rounded-xl border border-white/5">
                              <span className="text-amber-500 font-bold mt-0.5">•</span>
                              <span className="text-foreground/90">{mistake}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-muted-foreground">No common mistakes identified.</p>
                      )}
                    </CardContent>
                  </Card>

                  {analysis.submissionTips && (
                    <Card className="glass-card rounded-[2rem] border-primary/20 bg-primary/5">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-3 text-primary font-outfit text-2xl">
                          <Info className="h-6 w-6" />
                          Pro Submission Tips
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-foreground/90 leading-relaxed text-lg">{analysis.submissionTips}</p>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>
              </Tabs>
            </div>

            <div className="lg:col-span-4">
              <div className="sticky top-24">
                <ChatPanel formId={id} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}