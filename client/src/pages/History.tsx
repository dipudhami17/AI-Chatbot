import { Link } from "wouter";
import { ArrowLeft, MessageCircle, Trash2, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Conversation } from "@shared/schema";
import { format } from "date-fns";

export default function History() {
  const { data: conversations = [], isLoading } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
  });

  const deleteConversation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/conversations/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
    },
  });

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this conversation?")) {
      deleteConversation.mutate(id);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-2 px-4 py-3 bg-background/95 backdrop-blur border-b border-border">
        <div className="flex items-center gap-2">
          <Link href="/home">
            <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-lg font-semibold">Chat History</h1>
        </div>
        
        <div className="flex items-center gap-1">
          <Link href="/home">
            <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-home">
              <Home className="h-5 w-5" />
            </Button>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 px-4 py-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-pulse text-muted-foreground">Loading...</div>
          </div>
        ) : conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <MessageCircle className="w-12 h-12 text-muted-foreground mb-4" />
            <h2 className="text-lg font-medium mb-2">No conversations yet</h2>
            <p className="text-muted-foreground text-sm mb-4">
              Start a new chat with Hajur Baa
            </p>
            <Link href="/home">
              <Button data-testid="button-start-chat">Start Chatting</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {conversations.map((conversation) => (
              <Link key={conversation.id} href={`/chat/${conversation.id}`}>
                <div
                  className="flex items-center justify-between p-4 rounded-xl bg-card border border-card-border hover-elevate active-elevate-2 cursor-pointer"
                  data-testid={`conversation-${conversation.id}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-accent/50 flex items-center justify-center shrink-0">
                      <MessageCircle className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-medium truncate">{conversation.title}</h3>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(conversation.createdAt), "MMM d, yyyy 'at' h:mm a")}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => handleDelete(conversation.id, e)}
                    className="shrink-0 text-destructive hover:text-destructive"
                    data-testid={`button-delete-${conversation.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <footer className="py-6 text-center">
        <a
          href="https://www.facebook.com/dipendra.dhami.398121"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Made by Dipendra Dhami
        </a>
      </footer>
    </div>
  );
}
