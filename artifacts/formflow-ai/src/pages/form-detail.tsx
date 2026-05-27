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
import { format } from "date-fns";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  FileText, Trash2, ArrowLeft, AlertCircle, 
  CheckCircle2, Loader2, Info, CheckSquare, XCircle, Lightbulb
} from "lucide-react";
import ChatPanel from "./chat-panel";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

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

  const { data: analysis, isLoading: isLoadingAnalysis } = useGetFormAnalysis(id, {
    query: {
      enabled: !!id && form?.status === "done",
      queryKey: getGetFormAnalysisQueryKey(id),
    }
  });

  const analyzeMutation = useAnalyzeForm({
    mutation: {
      onSuccess: () => {
        toast({ title: "Analysis started", description: "Your form is now being analyzed." });
        queryClient.invalidateQueries({ queryKey: getGetFormQueryKey(id) });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to start analysis.", variant: "destructive" });
      }
    }
  });

  const deleteMutation = useDeleteForm({
    mutation: {
      onSuccess: () => {
        toast({ title: "Form deleted", description: "The form has been removed." });
        setLocation("/dashboard");
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to delete form.", variant: "destructive" });
      }
    }
  });

  if (!id) return <div>Invalid ID</div>;

  if (isLoadingForm) {
    return (
      <div className="container max-w-5xl mx-auto py-8 px-4 space-y-8">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!form) {
    return (
      <div className="container max-w-5xl mx-auto py-8 px-4">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>Form not found.</AlertDescription>
        </Alert>
        <Button onClick={() => setLocation("/dashboard")} className="mt-4" data-testid="button-back-dashboard">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
        </Button>
      </div>
    );
  }

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this form?")) {
      deleteMutation.mutate({ id });
    }
  };

  const parsedFields = analysis?.fields ? JSON.parse(analysis.fields) : [];
  const parsedChecklist = analysis?.documentChecklist ? JSON.parse(analysis.documentChecklist) : [];
  const parsedMistakes = analysis?.commonMistakes ? JSON.parse(analysis.commonMistakes) : [];

  return (
    <div className="container max-w-6xl mx-auto py-8 px-4 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => setLocation("/dashboard")} data-testid="button-back-dashboard">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold font-sans flex items-center gap-2">
              <FileText className="h-6 w-6 text-primary" />
              {form.originalName}
            </h1>
            <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
              <span>Uploaded {format(new Date(form.createdAt), 'MMM d, yyyy')}</span>
              <span>•</span>
              <Badge variant={
                form.status === "done" ? "default" :
                form.status === "error" ? "destructive" : "secondary"
              }>
                {form.status.toUpperCase()}
              </Badge>
              {form.formType && (
                <>
                  <span>•</span>
                  <Badge variant="outline">{form.formType}</Badge>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {form.status === "pending" && (
            <Button 
              onClick={() => analyzeMutation.mutate({ id })} 
              disabled={analyzeMutation.isPending}
              data-testid="button-analyze"
            >
              {analyzeMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Lightbulb className="mr-2 h-4 w-4" />}
              Analyze Form
            </Button>
          )}
          <Button variant="destructive" onClick={handleDelete} disabled={deleteMutation.isPending} data-testid="button-delete-form">
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      {form.status === "analyzing" && (
        <Card className="border-primary/50 bg-primary/5">
          <CardContent className="py-12 flex flex-col items-center justify-center text-center space-y-4">
            <Loader2 className="h-12 w-12 text-primary animate-spin" />
            <div className="space-y-2">
              <h3 className="text-lg font-medium">Analyzing Form</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Our AI is currently reading your form, identifying requirements, and preparing a detailed guide. This usually takes less than a minute.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {form.status === "error" && (
        <Alert variant="destructive">
          <XCircle className="h-4 w-4" />
          <AlertTitle>Analysis Failed</AlertTitle>
          <AlertDescription>
            We encountered an error while analyzing your form. Please try uploading it again or contacting support if the problem persists.
          </AlertDescription>
        </Alert>
      )}

      {form.status === "done" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="w-full grid grid-cols-4">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="fields">Field Guide</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
                <TabsTrigger value="tips">Mistakes & Tips</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="mt-6 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Summary</CardTitle>
                    <CardDescription>{analysis?.formTitle || 'Form Analysis'}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed">{analysis?.summary}</p>
                  </CardContent>
                </Card>
                
                {analysis?.eligibility && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                        Eligibility Criteria
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-relaxed">{analysis.eligibility}</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="fields" className="mt-6 space-y-4">
                {parsedFields.length > 0 ? (
                  parsedFields.map((field: any, idx: number) => (
                    <Card key={idx}>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center justify-between">
                          <span>{field.fieldName}</span>
                          {field.format && <Badge variant="secondary" className="font-normal">{field.format}</Badge>}
                        </CardTitle>
                        <CardDescription>{field.meaning}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="bg-muted p-3 rounded-md text-sm">
                          <strong>What to write:</strong> {field.whatToWrite}
                        </div>
                        {field.example && (
                          <div className="text-sm">
                            <span className="text-muted-foreground">Example: </span>
                            <span className="font-mono text-xs bg-primary/10 text-primary px-2 py-1 rounded">{field.example}</span>
                          </div>
                        )}
                        {field.commonMistake && (
                          <Alert variant="destructive" className="py-2 px-3 mt-2 bg-destructive/10 text-destructive border-none">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription className="text-xs ml-2">
                              Watch out: {field.commonMistake}
                            </AlertDescription>
                          </Alert>
                        )}
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <p className="text-muted-foreground text-center py-8">No specific fields extracted.</p>
                )}
              </TabsContent>

              <TabsContent value="documents" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckSquare className="h-5 w-5" />
                      Document Checklist
                    </CardTitle>
                    <CardDescription>Gather these documents before filling out the form.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {parsedChecklist.length > 0 ? (
                      <ul className="space-y-3">
                        {parsedChecklist.map((doc: string, idx: number) => (
                          <li key={idx} className="flex items-start gap-3 text-sm">
                            <div className="h-5 w-5 rounded border border-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                              <div className="h-3 w-3 bg-primary/20 rounded-sm"></div>
                            </div>
                            <span>{doc}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-muted-foreground">No required documents found.</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="tips" className="mt-6 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-amber-600">
                      <AlertCircle className="h-5 w-5" />
                      Common Mistakes
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {parsedMistakes.length > 0 ? (
                      <ul className="space-y-3 list-disc pl-5">
                        {parsedMistakes.map((mistake: string, idx: number) => (
                          <li key={idx} className="text-sm">{mistake}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-muted-foreground">No common mistakes flagged.</p>
                    )}
                  </CardContent>
                </Card>

                {analysis?.submissionTips && (
                  <Card className="bg-primary/5 border-primary/20">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-primary">
                        <Info className="h-5 w-5" />
                        Submission Tips
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-relaxed">{analysis.submissionTips}</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-6">
              <ChatPanel formId={id} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
