import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { MessageCircle, Plus, History, Info, Mail, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Orb } from "@/components/Orb";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Conversation } from "@shared/schema";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetDescription,
} from "@/components/ui/sheet";

export default function Home() {
  const [, setLocation] = useLocation();
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    const hasSeenOnboarding = sessionStorage.getItem("hajurbaa-onboarding");
    if (hasSeenOnboarding) {
      setShowContent(true);
      return;
    }

    const timer = setTimeout(() => {
      setShowContent(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const { data: conversations = [] } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
  });

  const createConversation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/conversations", { title: "New Chat" }),
    onSuccess: async (response) => {
      const data = await response.json();
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setLocation(`/chat/${data.id}`);
    },
  });

  const handleNewChat = () => {
    sessionStorage.setItem("hajurbaa-onboarding", "true");
    createConversation.mutate();
  };

  const handleChatWithHajurBaa = () => {
    sessionStorage.setItem("hajurbaa-onboarding", "true");
    if (conversations.length > 0) {
      setLocation(`/chat/${conversations[0].id}`);
    } else {
      createConversation.mutate();
    }
  };

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-background">
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-accent/20" />

      <header className="relative z-20 flex items-center justify-between p-4 md:p-6">
        <div className={`transition-all duration-1000 ${showContent ? 'opacity-100' : 'opacity-0'}`}>
          {showContent && (
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full"
                  data-testid="button-menu-open"
                >
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72">
                <SheetHeader>
                  <SheetTitle>Menu</SheetTitle>
                  <SheetDescription>Navigate to different sections</SheetDescription>
                </SheetHeader>
                <nav className="mt-6 flex flex-col gap-2">
                  <Link href="/about">
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3"
                      data-testid="button-nav-about"
                    >
                      <Info className="h-5 w-5" />
                      <span>About</span>
                    </Button>
                  </Link>
                  <Link href="/contact">
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-3"
                      data-testid="button-nav-contact"
                    >
                      <Mail className="h-5 w-5" />
                      <span>Contacts</span>
                    </Button>
                  </Link>
                </nav>
              </SheetContent>
            </Sheet>
          )}
        </div>
        
        <div className={`transition-all duration-1000 ${showContent ? 'opacity-100' : 'opacity-0'}`}>
          {showContent && <ThemeToggle />}
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4">
        <Orb className="mb-6" />
        
        <div className="text-center mb-10">
          <h1 
            className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-2"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            HAJUR BAA
          </h1>
          <p 
            className="text-base md:text-lg tracking-[0.3em] text-muted-foreground"
            style={{ fontFamily: "'Poppins', sans-serif" }}
          >
            W o r l d
          </p>
        </div>

        <div className={`flex flex-col gap-3 w-full max-w-xs transition-all duration-1000 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          {showContent ? (
            <>
              <Button
                onClick={handleChatWithHajurBaa}
                className="w-full py-6 text-base rounded-2xl"
                data-testid="button-chat-hajurbaa"
              >
                <MessageCircle className="mr-2 h-5 w-5" />
                Chat with Hajur Baa
              </Button>

              <Button
                variant="secondary"
                onClick={handleNewChat}
                disabled={createConversation.isPending}
                className="w-full py-6 text-base rounded-2xl"
                data-testid="button-new-chat"
              >
                <Plus className="mr-2 h-5 w-5" />
                New Chat
              </Button>

              <Button
                variant="outline"
                className="w-full py-6 text-base rounded-2xl"
                onClick={() => {
                  sessionStorage.setItem("hajurbaa-onboarding", "true");
                  if (conversations.length > 0) {
                    setLocation(`/chat/${conversations[0].id}`);
                  } else {
                    createConversation.mutate();
                  }
                }}
                disabled={createConversation.isPending}
                data-testid="button-chat-history"
              >
                <History className="mr-2 h-5 w-5" />
                Chat History
              </Button>
            </>
          ) : (
            <div className="h-[200px]" />
          )}
        </div>
      </main>

      <footer className="relative z-10 py-6 text-center">
        <a
          href="https://www.facebook.com/dipendra.dhami.398121"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          data-testid="link-footer-credit"
        >
          Made by Dipendra Dhami
        </a>
      </footer>
    </div>
  );
}
