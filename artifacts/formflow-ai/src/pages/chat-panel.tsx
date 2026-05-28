import { useState, useRef, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Send, User, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGetChatMessages, getGetChatMessagesQueryKey } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ChatPanel({ formId }: { formId: number }) {
  const [inputValue, setInputValue] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamContent, setStreamContent] = useState("");
  
  const queryClient = useQueryClient();
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const { data: messages = [], isLoading } = useGetChatMessages(formId, {
    query: {
      enabled: !!formId,
      queryKey: getGetChatMessagesQueryKey(formId),
    }
  });

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamContent]);

  const handleSend = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!inputValue.trim() || isStreaming) return;

    const userMessage = inputValue;
    setInputValue("");
    setIsStreaming(true);
    setStreamContent("");
    
    queryClient.invalidateQueries({ queryKey: getGetChatMessagesQueryKey(formId) });

    try {
      const response = await fetch(`/api/forms/${formId}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      });

      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ') && line !== 'data: [DONE]') {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                setStreamContent(prev => prev + data.content);
              }
              if (data.done) break;
            } catch (e) {
              // ignore parse error
            }
          }
        }
      }
    } catch (error) {
      console.error("Chat streaming error:", error);
    } finally {
      setIsStreaming(false);
      setStreamContent("");
      queryClient.invalidateQueries({ queryKey: getGetChatMessagesQueryKey(formId) });
    }
  };

  return (
    <div className="flex flex-col h-[600px] glass-card rounded-[2rem] border-white/5 overflow-hidden shadow-2xl relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
      
      <div className="p-5 border-b border-white/5 bg-card/50 flex items-center justify-between backdrop-blur-xl z-10">
        <div className="flex items-center gap-3">
           <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/30 relative">
              <Sparkles className="w-5 h-5 text-primary" />
              <div className="absolute top-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-card" />
           </div>
           <div>
             <h3 className="font-bold font-outfit text-white">Sakthi AI</h3>
             <p className="text-xs text-primary font-medium tracking-wide uppercase">Active Session</p>
           </div>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-5 scroll-smooth" ref={scrollRef}>
        <div className="space-y-6">
          {messages.length === 0 && !isLoading && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50 pt-20">
              <Sparkles className="w-12 h-12 text-primary" />
              <p className="text-sm font-medium">Ask me anything about this form.</p>
            </div>
          )}
          
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                key={msg.id} 
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border ${
                  msg.role === 'user' 
                    ? 'bg-muted border-border' 
                    : 'bg-primary/20 text-primary border-primary/30 shadow-[0_0_10px_hsl(var(--primary)/0.2)]'
                }`}>
                  {msg.role === 'user' ? <User size={14} /> : <Sparkles size={14} />}
                </div>
                <div className={`max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-muted/50 text-foreground border border-white/5 rounded-tr-sm' 
                    : 'bg-primary/10 text-white border border-primary/20 rounded-tl-sm'
                }`}>
                  {msg.content}
                </div>
              </motion.div>
            ))}
            
            {isStreaming && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-3"
              >
                <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-primary/20 text-primary border border-primary/30 shadow-[0_0_10px_hsl(var(--primary)/0.2)]">
                  <Sparkles size={14} className="animate-pulse" />
                </div>
                <div className="max-w-[85%] rounded-2xl rounded-tl-sm p-4 text-sm leading-relaxed bg-primary/10 text-white border border-primary/20 min-h-[52px]">
                  {streamContent || (
                    <div className="flex gap-1 items-center h-5">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" />
                      <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0.15s' }} />
                      <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0.3s' }} />
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      
      <div className="p-4 bg-card/80 backdrop-blur-xl border-t border-white/5 z-10">
        <form onSubmit={handleSend} className="relative flex items-center">
          <Input 
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask Sakthi..."
            disabled={isStreaming}
            className="w-full bg-muted/30 border-white/10 h-12 rounded-full pl-6 pr-14 text-white focus-visible:ring-primary/50 focus-visible:border-primary/50 transition-all placeholder:text-muted-foreground"
          />
          <Button 
            type="submit" 
            disabled={isStreaming || !inputValue.trim()} 
            size="icon" 
            className="absolute right-1 w-10 h-10 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-all disabled:opacity-50"
          >
            <Send className="h-4 w-4 ml-0.5" />
          </Button>
        </form>
      </div>
    </div>
  );
}