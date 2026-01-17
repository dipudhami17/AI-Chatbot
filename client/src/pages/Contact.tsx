import { Link } from "wouter";
import { ArrowLeft, Home, Mail, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SiFacebook } from "react-icons/si";

export default function Contact() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-2 px-4 py-3 bg-background/95 backdrop-blur border-b border-border">
        <div className="flex items-center gap-2">
          <Link href="/home">
            <Button variant="ghost" size="icon" className="rounded-full" data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-lg font-semibold">Contact</h1>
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

      <main className="flex-1 px-4 py-8 flex flex-col items-center justify-center">
        <div className="max-w-md w-full space-y-8 text-center">
          <div>
            <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
              Get in Touch
            </h2>
            <p className="text-muted-foreground">
              This AI was created with love and dedication.
            </p>
          </div>

          <div className="bg-card border border-card-border rounded-2xl p-6 space-y-6">
            <div>
              <h3 className="font-semibold mb-4">Created by</h3>
              <a
                href="https://www.facebook.com/dipendra.dhami.398121"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-accent hover-elevate active-elevate-2 transition-colors"
                data-testid="link-creator-facebook"
              >
                <SiFacebook className="w-5 h-5 text-[#1877F2]" />
                <span className="font-medium">Dipendra Dhami</span>
                <ExternalLink className="w-4 h-4 text-muted-foreground" />
              </a>
            </div>

            <div className="border-t border-border pt-6">
              <h3 className="font-semibold mb-4">Email Support</h3>
              <a
                href="mailto:support@hajurbaa.website"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-accent hover-elevate active-elevate-2 transition-colors"
                data-testid="link-email-support"
              >
                <Mail className="w-5 h-5" />
                <span className="font-medium">support@hajurbaa.website</span>
              </a>
            </div>
          </div>

          <p className="text-sm text-muted-foreground">
            Thank you for using Hajur Baa. Your feedback and support means everything.
          </p>
        </div>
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
