import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { UploadCloud, File as FileIcon, X, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAnalyzeForm } from "@workspace/api-client-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export default function Upload() {
  const [, setLocation] = useLocation();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const analyzeForm = useAnalyzeForm();

  const handleFile = (selected: File) => {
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) handleFile(selected);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const selected = e.dataTransfer.files?.[0];
    if (selected) handleFile(selected);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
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

      if (!res.ok) throw new Error("Failed to upload form");

      const data = await res.json();
      await analyzeForm.mutateAsync({ id: data.id });
      
      toast.success("Form submitted for analysis");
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
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="container mx-auto px-4 py-20 max-w-3xl min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center"
    >
      <div className="text-center space-y-4 mb-12 w-full">
        <h1 className="text-4xl md:text-5xl font-bold text-foreground font-outfit text-white">
          Initialize <span className="text-primary">Analysis</span>
        </h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Upload any form or document. FormSakthi will extract the requirements and guide you step-by-step.
        </p>
      </div>

      <div className="w-full relative">
        {/* Glow effect behind card */}
        <div className={`absolute -inset-1 bg-gradient-to-r from-primary/30 to-amber-600/30 rounded-[2rem] blur-xl opacity-0 transition-opacity duration-500 ${isDragging || file ? 'opacity-100' : ''}`} />
        
        <Card className={`relative glass-card border-2 transition-all duration-300 rounded-[2rem] overflow-hidden ${
          isDragging ? "border-primary bg-card" : "border-border/50"
        }`}>
          <CardContent className="p-0">
            <AnimatePresence mode="wait">
              {!file ? (
                <motion.div 
                  key="upload-zone"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="p-12 md:p-20 flex flex-col items-center justify-center space-y-6 text-center cursor-pointer"
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-500 ${
                    isDragging ? "bg-primary text-primary-foreground scale-110 shadow-[0_0_30px_hsl(var(--primary)/0.5)]" : "bg-primary/10 text-primary border border-primary/20"
                  }`}>
                    <UploadCloud className="w-10 h-10" />
                  </div>
                  <div>
                    <p className="text-xl font-bold text-white mb-2">Click to upload or drag and drop</p>
                    <p className="text-muted-foreground">PDF, JPG, or PNG (max 10MB)</p>
                  </div>
                  
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept=".pdf,image/jpeg,image/png" 
                    onChange={handleFileChange}
                  />
                </motion.div>
              ) : (
                <motion.div 
                  key="preview-zone"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-8 md:p-12"
                >
                  <div className="flex flex-col items-center text-center space-y-8">
                    <div className="relative group">
                      {preview ? (
                        <div className="w-40 h-48 rounded-xl overflow-hidden border-2 border-primary/50 shadow-2xl shadow-primary/20 relative">
                          <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                             <Button variant="destructive" size="icon" onClick={(e) => { e.stopPropagation(); clearFile(); }} className="rounded-full">
                               <X className="w-5 h-5" />
                             </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="w-40 h-48 rounded-xl bg-card border-2 border-primary/50 flex items-center justify-center shadow-2xl shadow-primary/20 relative">
                          <FileIcon className="w-16 h-16 text-primary" />
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-xl">
                             <Button variant="destructive" size="icon" onClick={(e) => { e.stopPropagation(); clearFile(); }} className="rounded-full">
                               <X className="w-5 h-5" />
                             </Button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <p className="font-bold text-xl text-white truncate max-w-sm px-4" title={file.name}>{file.name}</p>
                      <p className="text-primary font-medium">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>

                    <Button 
                      onClick={handleUpload} 
                      disabled={isUploading} 
                      className="w-full md:w-auto min-w-[240px] rounded-full floating-btn h-14 text-lg bg-primary text-primary-foreground font-bold shadow-[0_0_20px_hsl(var(--primary)/0.3)] relative overflow-hidden group"
                    >
                      {isUploading ? (
                        <span className="flex items-center">
                          <Loader2 className="w-5 h-5 mr-3 animate-spin" />
                          Processing...
                        </span>
                      ) : (
                        <span className="flex items-center">
                          <Sparkles className="w-5 h-5 mr-2" />
                          Begin Analysis
                        </span>
                      )}
                      
                      {isUploading && (
                        <motion.div 
                          className="absolute inset-0 bg-white/20"
                          initial={{ x: "-100%" }}
                          animate={{ x: "100%" }}
                          transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                        />
                      )}
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}