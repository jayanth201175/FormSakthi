import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { UploadCloud, Camera, File as FileIcon, X, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAnalyzeForm } from "@workspace/api-client-react";
import { toast } from "sonner";

export default function Upload() {
  const [, setLocation] = useLocation();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const analyzeForm = useAnalyzeForm();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    
    // Quick validation
    if (!selected.type.match(/(image\/(jpeg|png)|application\/pdf)/)) {
      toast.error("Invalid file type. Please upload a PDF, JPG, or PNG.");
      return;
    }

    setFile(selected);
    if (selected.type.startsWith("image/")) {
      const url = URL.createObjectURL(selected);
      setPreview(url);
    } else {
      setPreview(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/forms/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error("Failed to upload form");
      }

      const data = await res.json();
      
      // Trigger analysis
      await analyzeForm.mutateAsync({ id: data.id });
      
      toast.success("Form uploaded successfully!");
      setLocation(`/forms/${data.id}`);

    } catch (error) {
      toast.error("Upload failed. Please try again.");
      console.error(error);
      setIsUploading(false);
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <div className="text-center space-y-4 mb-10">
        <h1 className="text-3xl font-bold text-foreground">Upload your form</h1>
        <p className="text-muted-foreground text-lg">
          We'll analyze the document and provide a simple, step-by-step guide.
        </p>
      </div>

      <Card className="border-2 border-dashed border-border overflow-hidden bg-card/50">
        <CardContent className="p-0">
          {!file ? (
            <div className="p-12 flex flex-col items-center justify-center space-y-6 text-center">
              <div className="bg-primary/10 text-primary p-4 rounded-full">
                <UploadCloud className="w-10 h-10" />
              </div>
              <div>
                <p className="text-lg font-medium text-foreground mb-1">Drag and drop or choose a file</p>
                <p className="text-sm text-muted-foreground">Supports PDF, JPG, PNG up to 10MB</p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 w-full max-w-xs pt-4">
                <Button 
                  onClick={() => fileInputRef.current?.click()} 
                  className="flex-1 rounded-full shadow-md"
                >
                  <FileIcon className="w-4 h-4 mr-2" />
                  Browse Files
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => cameraInputRef.current?.click()}
                  className="flex-1 rounded-full border-border bg-background"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  Use Camera
                </Button>
              </div>
              
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept=".pdf,image/jpeg,image/png" 
                onChange={handleFileChange}
              />
              <input 
                type="file" 
                ref={cameraInputRef} 
                className="hidden" 
                accept="image/*" 
                capture="environment"
                onChange={handleFileChange}
              />
            </div>
          ) : (
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-lg flex items-center">
                  <FileIcon className="w-5 h-5 mr-2 text-primary" />
                  Ready to analyze
                </h3>
                <Button variant="ghost" size="icon" onClick={clearFile} disabled={isUploading} className="rounded-full">
                  <X className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="bg-muted rounded-xl p-4 flex items-start gap-4 mb-8">
                {preview ? (
                  <div className="w-20 h-20 rounded-lg overflow-hidden border border-border shrink-0 bg-background flex items-center justify-center">
                    <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-lg bg-background border border-border flex items-center justify-center shrink-0">
                    <FileIcon className="w-8 h-8 text-muted-foreground" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-foreground truncate" title={file.name}>{file.name}</p>
                  <p className="text-sm text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </div>

              <Button 
                onClick={handleUpload} 
                disabled={isUploading} 
                className="w-full rounded-full shadow-lg h-14 text-lg"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Analyzing Document...
                  </>
                ) : (
                  "Analyze Form Now"
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      
      <div className="mt-8 flex items-start gap-3 text-sm text-muted-foreground bg-blue-50 dark:bg-blue-900/10 p-4 rounded-xl border border-blue-100 dark:border-blue-900/30">
        <AlertCircle className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
        <p>
          <strong className="text-foreground dark:text-blue-200 block mb-1">Privacy First</strong>
          We analyze your form to provide guidance but we do not store sensitive personal information extracted from your documents after your session ends.
        </p>
      </div>
    </div>
  );
}
