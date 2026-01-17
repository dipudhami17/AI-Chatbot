import { useState, useEffect, useRef } from "react";
import { useParams, useLocation, Link } from "wouter";
import { ArrowLeft, Trash2, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ChatMessage, StreamingMessage } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";
import { TypingIndicator } from "@/components/TypingIndicator";
import { useQuery } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Message, Conversation } from "@shared/schema";

interface ConversationWithMessages extends Conversation {
  messages: Message[];
}

export default function Chat() {
  const params = useParams<{ id: string }>();
  const conversationId = parseInt(params.id || "0");
  const [, setLocation] = useLocation();
  const [isTyping, setIsTyping] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: conversation, isLoading, refetch } = useQuery<ConversationWithMessages>({
    queryKey: ["/api/conversations", conversationId],
    enabled: conversationId > 0,
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation?.messages, streamingContent]);

  const sendMessage = async (content: string) => {
    setIsTyping(true);
    setStreamingContent("");
    setIsStreaming(false);

    try {
      // Using raw fetch for SSE streaming - apiRequest doesn't support Server-Sent Events
      const response = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (!response.ok) throw new Error("Failed to send message");

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();
      let buffer = "";

      setIsTyping(false);
      setIsStreaming(true);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.content) {
              setStreamingContent((prev) => prev + data.content);
            }
            if (data.done) {
              setIsStreaming(false);
              await refetch();
            }
            if (data.error) {
              console.error("Stream error:", data.error);
              setIsStreaming(false);
            }
          } catch (e) {
            // Ignore JSON parse errors for incomplete data
          }
        }
      }
    } catch (error) {
      console.error("Failed to send message:", error);
      setIsTyping(false);
      setIsStreaming(false);
    }
  };

  const handleClearChat = async () => {
    if (confirm("Are you sure you want to delete this conversation?")) {
      try {
        await apiRequest("DELETE", `/api/conversations/${conversationId}`);
        queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
        setLocation("/home");
      } catch (error) {
        console.error("Failed to delete conversation:", error);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  const messages = conversation?.messages || [];
  const isBusy = isTyping || isStreaming;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-2 px-4 py-3 bg-background/95 backdrop-blur border-b border-border">
        <div className="flex items-center gap-2">
          <Link href="/home">
            <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-back-home">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-lg font-semibold">Hajur Baa</h1>
            {isTyping && (
              <p className="text-xs text-muted-foreground">thinking...</p>
            )}
            {isStreaming && (
              <p className="text-xs text-muted-foreground">speaking...</p>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClearChat}
            className="rounded-full text-destructive hover:text-destructive"
            data-testid="button-clear-chat"
          >
            <Trash2 className="h-5 w-5" />
          </Button>
          <Link href="/home">
            <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-home">
              <Home className="h-5 w-5" />
            </Button>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-6">
        {messages.length === 0 && !isTyping && !isStreaming && (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <div className="w-20 h-20 mb-6 rounded-full bg-accent/50 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-12 h-12 opacity-60">
                <defs>
                  <radialGradient id="miniOrb" cx="40%" cy="40%" r="60%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.8)" />
                    <stop offset="100%" stopColor="rgba(140,170,195,0.4)" />
                  </radialGradient>
                </defs>
                <ellipse cx="50" cy="50" rx="35" ry="32" fill="url(#miniOrb)" />
              </svg>
            </div>
            <h2 className="text-xl font-medium mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>
              Namaste, Babu
            </h2>
            <p className="text-muted-foreground text-sm max-w-xs leading-relaxed">
              Hajur Baa sanga kura garnuhosh. Ma timro kura sundai chu.
            </p>
          </div>
        )}

        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}

        {isStreaming && streamingContent && (
          <StreamingMessage content={streamingContent} isComplete={false} />
        )}

        {isTyping && !isStreaming && (
          <div className="flex justify-start mb-4">
            <div className="px-4 py-3 rounded-2xl bg-card border border-card-border rounded-bl-sm">
              <TypingIndicator />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </main>

      <ChatInput onSend={sendMessage} disabled={isBusy} />
    </div>
  );
}
