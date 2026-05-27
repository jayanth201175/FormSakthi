import { useState, useRef, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Send, User, Bot, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGetChatMessages, getGetChatMessagesQueryKey } from "@workspace/api-client-react";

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
              if (data.done) {
                break;
              }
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
    <div className="flex flex-col h-[500px] sm:h-[600px] border rounded-lg bg-card overflow-hidden">
      <div className="p-4 border-b bg-muted/50">
        <h3 className="font-semibold">AI Assistant</h3>
        <p className="text-xs text-muted-foreground">Ask questions about this form</p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4" ref={scrollRef}>
        <div className="space-y-4">
          {messages.length === 0 && !isLoading && (
            <div className="text-center text-muted-foreground text-sm py-8">
              No messages yet. Send a message to start chatting!
            </div>
          )}
          
          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'
              }`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`max-w-[80%] rounded-lg p-3 text-sm ${
                msg.role === 'user' 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-muted text-foreground'
              }`}>
                {msg.content}
              </div>
            </div>
          ))}
          
          {isStreaming && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-secondary text-secondary-foreground">
                <Bot size={16} />
              </div>
              <div className="max-w-[80%] rounded-lg p-3 text-sm bg-muted text-foreground">
                {streamContent || <Loader2 className="h-4 w-4 animate-spin" />}
              </div>
            </div>
          )}
        </div>
      </div>
      
      <div className="p-4 border-t bg-card">
        <form onSubmit={handleSend} className="flex gap-2">
          <Input 
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type your message..."
            disabled={isStreaming}
            data-testid="input-chat-message"
          />
          <Button type="submit" disabled={isStreaming || !inputValue.trim()} size="icon" data-testid="button-send-chat">
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
