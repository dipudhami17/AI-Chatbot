import { useState, useEffect, useRef } from "react";
import { useParams, useLocation, Link } from "wouter";
import { Menu, Home, Plus, Trash2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ChatMessage, StreamingMessage } from "@/components/ChatMessage";
import { ChatInput } from "@/components/ChatInput";
import { TypingIndicator } from "@/components/TypingIndicator";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Message, Conversation } from "@shared/schema";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetDescription,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";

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
  const [sheetOpen, setSheetOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: conversation, isLoading, refetch } = useQuery<ConversationWithMessages>({
    queryKey: ["/api/conversations", conversationId],
    enabled: conversationId > 0,
  });

  const { data: allConversations = [] } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
  });

  const createConversation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/conversations", { title: "New Chat" }),
    onSuccess: async (response) => {
      const data = await response.json();
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setSheetOpen(false);
      setLocation(`/chat/${data.id}`);
    },
  });

  const deleteConversation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/conversations/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
    },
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
            // Ignore JSON parse errors
          }
        }
      }
    } catch (error) {
      console.error("Failed to send message:", error);
      setIsTyping(false);
      setIsStreaming(false);
    }
  };

  const handleDeleteConversation = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (confirm("Delete this conversation?")) {
      await deleteConversation.mutateAsync(id);
      if (id === conversationId) {
        const remaining = allConversations.filter(c => c.id !== id);
        if (remaining.length > 0) {
          setLocation(`/chat/${remaining[0].id}`);
        } else {
          setLocation("/");
        }
      }
    }
  };

  const handleNewChat = () => {
    createConversation.mutate();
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
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-menu-open">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 flex flex-col">
              <SheetHeader>
                <SheetTitle>Hajur Baa</SheetTitle>
                <SheetDescription>Navigation and chat history</SheetDescription>
              </SheetHeader>
              
              <div className="mt-6 flex flex-col gap-2">
                <Link href="/">
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-3"
                    onClick={() => setSheetOpen(false)}
                    data-testid="button-nav-home"
                  >
                    <Home className="h-5 w-5" />
                    <span>Return to Home</span>
                  </Button>
                </Link>
                <Button
                  variant="secondary"
                  className="w-full justify-start gap-3"
                  onClick={handleNewChat}
                  disabled={createConversation.isPending}
                  data-testid="button-new-chat"
                >
                  <Plus className="h-5 w-5" />
                  <span>New Chat</span>
                </Button>
              </div>

              <div className="mt-6 flex-1 flex flex-col min-h-0">
                <h3 className="text-sm font-medium text-muted-foreground mb-2 px-1">Chat History</h3>
                <ScrollArea className="flex-1">
                  <div className="flex flex-col gap-1 pr-3">
                    {allConversations.length === 0 ? (
                      <p className="text-sm text-muted-foreground px-1">No conversations yet</p>
                    ) : (
                      allConversations.map((conv) => (
                        <div
                          key={conv.id}
                          className={`group flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer hover-elevate ${
                            conv.id === conversationId ? "bg-accent" : ""
                          }`}
                          onClick={() => {
                            setSheetOpen(false);
                            setLocation(`/chat/${conv.id}`);
                          }}
                          data-testid={`button-chat-${conv.id}`}
                        >
                          <MessageCircle className="h-4 w-4 shrink-0 text-muted-foreground" />
                          <span className="flex-1 text-sm truncate">{conv.title}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive"
                            onClick={(e) => handleDeleteConversation(conv.id, e)}
                            data-testid={`button-delete-${conv.id}`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </div>
            </SheetContent>
          </Sheet>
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
        
        <ThemeToggle />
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
